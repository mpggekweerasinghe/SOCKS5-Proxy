Simple SOCKS5 Proxy Server in Node.js

A basic SOCKS5 proxy server implemented in Node.js for a take-home assessment (Intern Developer – Proxy Infrastructure). It supports accepting client connections, forwarding TCP traffic (basic tunneling),
logging connections, and username/password authentication, with a configurable listening port via an environment variable.


Prerequisites

1. Node.js: Version 14 or higher. Download from nodejs.org.

2. curl: For testing the proxy. On Windows, download from curl.se/windows and add to PATH (e.g., C:\curl\bin), or use the built-in curl if available (Windows 10 build 17063+ or Windows 11). On macOS/Linux, 
curl is typically pre-installed.

3. Git: For creating the GitHub repository. Download from git-scm.com.


How to Run

1. Clone this repository:

                                             git clone https://github.com/yourusername/socks5-proxy-nodejs.git
                                             cd socks5-proxy-nodejs

2. Install Node.js dependencies (none required, as only standard libraries are used).

                                             Run the proxy server (default port 1080): node proxy.js

If port 1080 is in use, use a custom port (e.g., 8080):

                                             PROXY_PORT=8080 node proxy.js


Configuration

Listening Port: Configured via the PROXY_PORT environment variable. Default is 1080.

                                             Example: PROXY_PORT=8080 node proxy.js

Authentication: Hardcoded credentials:

                                             Username: proxyuser

                                             Password: proxypass



Example Test

Test the proxy using curl in a new terminal while the server is running

1. Correct Credentials:
On Windows (use curl.exe to avoid PowerShell alias):

                                            curl.exe --socks5-hostname localhost:1080 --proxy-user proxyuser:proxypass https://ipinfo.io

If using a custom port (e.g., 8080), replace localhost:1080 with localhost:8080.

Expected Output: JSON response from 

ipinfo.io (e.g., 
                                         {

                                            "ip": "....",
                                            "hostname": "....",
                                            "city": "....",
                                            "region": "....",
                                            "country": "....",
                                            "loc": "....",
                                            "org": ".....",
                                            "postal": "...",
                                            "timezone": "...",
                                            "readme": "....."
                                        }) 

and server logs showing:

New connection from 127.0.0.1:XXXXX
Connecting to ipinfo.io:443 from 127.0.0.1



2. Incorrect Credentials (to verify authentication):

Test with wrong username/password:

                                             curl.exe --socks5-hostname localhost:1080 --proxy-user wronguser:wrongpass https://ipinfo.io

Expected Output: 
                                             curl: (97) User was rejected by the SOCKS5 server (1 1) and server log:

                                             Auth failed for user: wronguser