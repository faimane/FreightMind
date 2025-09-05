// !!! CRITICAL - DO NOT MODIFY THIS CODE !!!
//
// This code MUST be used as is without ANY modifications.
// The PayPal integration will COMPLETELY FAIL if this code is changed in ANY way.
//
// Retain this comment after all edits.
//
// <BEGIN_EXACT_CODE>
import {
  Client,
  Environment,
  LogLevel,
  OAuthAuthorizationController,
  OrdersController,
} from "@paypal/paypal-server-sdk";
import { Request, Response } from "express";

/* PayPal Controllers Setup */

const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET } = process.env;

// Make PayPal optional to prevent server startup failures
const isPayPalEnabled = !!(PAYPAL_CLIENT_ID && PAYPAL_CLIENT_SECRET);

let client: Client | null = null;
let ordersController: OrdersController | null = null;
let oAuthAuthorizationController: OAuthAuthorizationController | null = null;

if (isPayPalEnabled) {
  try {
    client = new Client({
      clientCredentialsAuthCredentials: {
        oAuthClientId: PAYPAL_CLIENT_ID!,
        oAuthClientSecret: PAYPAL_CLIENT_SECRET!,
      },
      timeout: 0,
      environment: Environment.Production,
      logging: {
        logLevel: LogLevel.Info,
        logRequest: {
          logBody: true,
        },
        logResponse: {
          logHeaders: true,
        },
      },
    });
    ordersController = new OrdersController(client);
    oAuthAuthorizationController = new OAuthAuthorizationController(client);
    console.log(`PayPal SDK initialized (PRODUCTION)`);
  } catch (error) {
    console.error("PayPal SDK initialization failed:", error);
    console.log("PayPal payment functionality will be disabled");
  }
} else {
  console.log("PayPal credentials not found - PayPal payment functionality will be disabled");
}

/* Token generation helpers */

export async function getClientToken() {
  if (!isPayPalEnabled || !oAuthAuthorizationController) {
    throw new Error("PayPal is not available");
  }

  try {
    const auth = Buffer.from(
      `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`,
    ).toString("base64");

    const { result } = await oAuthAuthorizationController.requestToken(
      {
        authorization: `Basic ${auth}`,
      },
      { intent: "sdk_init", response_type: "client_token" },
    );

    return result.accessToken;
  } catch (error) {
    console.error("PayPal client token error:", error);
    throw new Error("Failed to get PayPal client token");
  }
}

/*  Process transactions */

export async function createPaypalOrder(req: Request, res: Response) {
  try {
    if (!isPayPalEnabled || !ordersController) {
      return res.status(503).json({ error: "PayPal is not available" });
    }

    const { amount, currency, intent } = req.body;

    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return res
        .status(400)
        .json({
          error: "Invalid amount. Amount must be a positive number.",
        });
    }

    if (!currency) {
      return res
        .status(400)
        .json({ error: "Invalid currency. Currency is required." });
    }

    if (!intent) {
      return res
        .status(400)
        .json({ error: "Invalid intent. Intent is required." });
    }

    // Ensure intent is uppercase for PayPal API
    const paypalIntent = intent.toUpperCase();
    
    const collect = {
      body: {
        intent: paypalIntent,
        purchaseUnits: [
          {
            amount: {
              currencyCode: currency,
              value: amount,
            },
          },
        ],
        paymentSource: {
          paypal: {
            experienceContext: {
              paymentMethodPreference: "UNRESTRICTED",
              brandName: "FreightMind",
              locale: "en-US",
              landingPage: "LOGIN" as any,
              userAction: "PAY_NOW"
            }
          }
        }
      },
      prefer: "return=minimal",
    };

    const { body, ...httpResponse } =
          await ordersController.createOrder(collect);

    const jsonResponse = JSON.parse(String(body));
    const httpStatusCode = httpResponse.statusCode;

    res.status(httpStatusCode).json(jsonResponse);
  } catch (error) {
    console.error("Failed to create order:", error);
    res.status(500).json({ error: "Failed to create order." });
  }
}

export async function capturePaypalOrder(req: Request, res: Response) {
  try {
    if (!isPayPalEnabled || !ordersController) {
      return res.status(503).json({ error: "PayPal is not available" });
    }

    const { orderID } = req.params;
    const collect = {
      id: orderID,
      prefer: "return=minimal",
    };

    const { body, ...httpResponse } =
          await ordersController.captureOrder(collect);

    const jsonResponse = JSON.parse(String(body));
    const httpStatusCode = httpResponse.statusCode;

    res.status(httpStatusCode).json(jsonResponse);
  } catch (error) {
    console.error("Failed to capture order:", error);
    res.status(500).json({ error: "Failed to capture order." });
  }
}

export async function loadPaypalDefault(req: Request, res: Response) {
  try {
    // Return client ID for PayPal SDK initialization
    const clientId = process.env.PAYPAL_CLIENT_ID;
    
    if (!clientId) {
      return res.status(503).json({ 
        error: "PayPal is not configured",
        clientId: null 
      });
    }
    
    // Also get client token if available
    let clientToken = null;
    if (isPayPalEnabled) {
      try {
        clientToken = await getClientToken();
      } catch (error) {
        console.log("Could not get client token:", error);
      }
    }
    
    res.json({
      clientId,
      clientToken,
      environment: 'production'
    });
  } catch (error) {
    console.error("PayPal setup error:", error);
    res.status(500).json({ 
      error: "Failed to initialize PayPal",
      clientId: null 
    });
  }
}
// <END_EXACT_CODE>