import requests
import re
from urllib.parse import urljoin

def scan_js_files(url):
    if not url.startswith("http"):
        url = "http://" + url
        
    headers = {'User-Agent': 'Mozilla/5.0'}
    results = {"secrets": [], "endpoints": [], "total_files": 0, "message": ""}
    
    try:
        res = requests.get(url, headers=headers, timeout=15)
        js_files = re.findall(r'src=["\'](.*?\.js.*?)["\']', res.text)
        
        if not js_files:
            results["message"] = "No JS files found on this page."
            return results
            
        results["total_files"] = len(js_files)
        
        for js in js_files:
            js_url = urljoin(url, js)
            try:
                js_content = requests.get(js_url, headers=headers, timeout=10).text
                
                secret_patterns = [
                    r'AKIA[0-9A-Z]{16}', 
                    r'AIza[0-9A-Za-z\\-_]{35}', 
                    r'(?i)(api_key|apikey|secret|password|token)[\'"\s:=]+([a-zA-Z0-9_\-]{10,})'
                ]
                for pattern in secret_patterns:
                    matches = re.findall(pattern, js_content)
                    for match in matches:
                        val = match if isinstance(match, str) else match[1]
                        if len(val) > 5:
                            results["secrets"].append({"file": js, "type": "Secret", "value": val})

                endpoint_pattern = r'["\'](/api/[a-zA-Z0-9_\-/]+|/v[0-9]/[a-zA-Z0-9_\-/]+)["\']'
                eps = re.findall(endpoint_pattern, js_content)
                for ep in eps:
                    results["endpoints"].append({"file": js, "endpoint": ep})

            except Exception:
                pass
        return results
    except Exception as e:
        return {"error": str(e)}