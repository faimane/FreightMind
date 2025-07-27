#!/bin/bash

# EC2 Connection Test Script
echo "=== FreightMind EC2 Connection Test ==="
echo "Instance IP: 54.81.44.189"
echo "Key file: freightmind_1753650378587.pem"
echo ""

# Test SSH connection with timeout
echo "1. Testing SSH connection..."
timeout 10 ssh -i freightmind_1753650378587.pem -o ConnectTimeout=10 -o BatchMode=yes ec2-user@54.81.44.189 "echo 'Connected successfully'" 2>&1

# Test if port 22 is open
echo ""
echo "2. Testing port 22 connectivity..."
timeout 5 bash -c "</dev/tcp/54.81.44.189/22" 2>/dev/null && echo "Port 22 is open" || echo "Port 22 is closed or filtered"

# Check key file permissions
echo ""
echo "3. Checking key file permissions..."
ls -la freightmind_1753650378587.pem

echo ""
echo "=== Troubleshooting Steps ==="
echo "If connection fails:"
echo "1. Check EC2 instance status in AWS Console"
echo "2. Verify Security Group allows SSH (port 22) from your IP"
echo "3. Confirm instance is running and has public IP"
echo "4. Check if instance is in public subnet with Internet Gateway"