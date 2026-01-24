## 2024-05-22 - SSRF in WebhookService
**Vulnerability:** The `WebhookService` allowed users to configure an `external_api_url` which was used blindly to make HTTP POST requests. This could allow attackers to target internal services (SSRF).
**Learning:** Even internal helper services like webhooks need strict input validation, especially when the target URL is user-configurable.
**Prevention:** Implemented strict URL validation (scheme check and DNS resolution to check for private IPs) before allowing the request.
