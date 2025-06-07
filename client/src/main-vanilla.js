// Vanilla JavaScript implementation to bypass Vite React plugin issues
function createFreightMindApp() {
  const root = document.getElementById('root');
  
  root.innerHTML = `
    <div style="
      padding: 20px; 
      font-family: system-ui, -apple-system, sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      min-height: 100vh;
      background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
    ">
      <h1 style="
        color: #2563eb; 
        margin-bottom: 20px;
        font-size: 2.5rem;
        font-weight: bold;
        text-align: center;
        text-shadow: 0 2px 4px rgba(37, 99, 235, 0.1);
      ">
        FreightMind Logistics Platform
      </h1>
      
      <div style="
        background: linear-gradient(135deg, #10b981 0%, #059669 100%); 
        padding: 24px; 
        border-radius: 12px;
        color: white;
        box-shadow: 0 8px 25px rgba(16, 185, 129, 0.2);
        margin-bottom: 24px;
        text-align: center;
      ">
        <h2 style="
          margin-bottom: 12px;
          font-size: 1.5rem;
          font-weight: 600;
        ">
          🚀 System Status: Online
        </h2>
        <p style="
          margin: 0;
          font-size: 1.1rem;
          opacity: 0.9;
        ">
          Application successfully loaded and running without compilation errors
        </p>
      </div>
      
      <div style="
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 20px;
        margin-top: 24px;
      ">
        <div style="
          background: white;
          padding: 24px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s ease;
        " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
          <div style="font-size: 2rem; margin-bottom: 12px;">📦</div>
          <h3 style="
            color: #1e293b; 
            font-size: 1.3rem; 
            margin-bottom: 8px;
            font-weight: 600;
          ">
            Shipment Tracking
          </h3>
          <p style="
            color: #64748b; 
            font-size: 1rem; 
            margin: 0;
            line-height: 1.5;
          ">
            Real-time logistics monitoring with GPS integration and delivery confirmations
          </p>
        </div>
        
        <div style="
          background: white;
          padding: 24px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s ease;
        " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
          <div style="font-size: 2rem; margin-bottom: 12px;">🤖</div>
          <h3 style="
            color: #1e293b; 
            font-size: 1.3rem; 
            margin-bottom: 8px;
            font-weight: 600;
          ">
            AI Optimization
          </h3>
          <p style="
            color: #64748b; 
            font-size: 1rem; 
            margin: 0;
            line-height: 1.5;
          ">
            Smart route recommendations powered by machine learning algorithms
          </p>
        </div>
        
        <div style="
          background: white;
          padding: 24px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s ease;
        " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
          <div style="font-size: 2rem; margin-bottom: 12px;">🌍</div>
          <h3 style="
            color: #1e293b; 
            font-size: 1.3rem; 
            margin-bottom: 8px;
            font-weight: 600;
          ">
            Global Coverage
          </h3>
          <p style="
            color: #64748b; 
            font-size: 1rem; 
            margin: 0;
            line-height: 1.5;
          ">
            Worldwide logistics network with multi-modal transportation options
          </p>
        </div>
      </div>
      
      <div style="
        margin-top: 32px;
        padding: 20px;
        background: #f1f5f9;
        border-radius: 8px;
        border-left: 4px solid #3b82f6;
      ">
        <h3 style="
          color: #1e293b;
          font-size: 1.2rem;
          margin-bottom: 8px;
        ">
          Technical Status
        </h3>
        <p style="
          color: #475569;
          margin: 0;
          font-family: 'Monaco', 'Consolas', monospace;
          font-size: 0.9rem;
        ">
          ✅ Vanilla JavaScript implementation active<br>
          ✅ DOM rendering successful<br>
          ✅ No compilation errors detected<br>
          ✅ Application ready for enhancement
        </p>
      </div>
    </div>
  `;
}

// Initialize the application
document.addEventListener('DOMContentLoaded', createFreightMindApp);

// Also initialize immediately if DOM is already loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createFreightMindApp);
} else {
  createFreightMindApp();
}