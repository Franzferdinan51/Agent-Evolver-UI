
import aiohttp
import logging
import json
import asyncio
import ipaddress
from urllib.parse import urlparse
from typing import Dict, Any

logger = logging.getLogger("WebhookService")

class WebhookService:
    def __init__(self):
        self.session = None

    async def _get_session(self):
        if self.session is None:
            self.session = aiohttp.ClientSession()
        return self.session

    async def _resolve_ip(self, host: str) -> str:
        try:
            # Check if host is already an IP
            ipaddress.ip_address(host)
            return host
        except ValueError:
            pass

        loop = asyncio.get_running_loop()
        try:
            # Resolve asynchronously
            info = await loop.getaddrinfo(host, None)
            # Return the first IP found (info is list of tuples, [0][4] is sockaddr, [0] is ip)
            return info[0][4][0]
        except Exception as e:
            logger.warning(f"Failed to resolve host {host}: {e}")
            raise

    async def _is_safe_url(self, url: str) -> bool:
        try:
            parsed = urlparse(url)
            if parsed.scheme not in ('http', 'https'):
                logger.warning(f"Blocked unsafe scheme: {parsed.scheme}")
                return False

            hostname = parsed.hostname
            if not hostname:
                return False

            try:
                ip_str = await self._resolve_ip(hostname)
                ip = ipaddress.ip_address(ip_str)

                if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast:
                    logger.warning(f"Blocked access to private IP: {ip_str} ({hostname})")
                    return False

            except Exception:
                return False

            return True
        except Exception as e:
            logger.error(f"URL validation error: {e}")
            return False

    async def send_event(self, url: str, secret: str, event_type: str, payload: Dict[str, Any]):
        """
        Sends an asynchronous POST request to the external application.
        """
        if not url:
            return

        # Security Check: Prevent SSRF
        if not await self._is_safe_url(url):
            logger.error(f"Security: Blocked outbound webhook to unsafe URL: {url}")
            return

        session = await self._get_session()
        
        headers = {
            "Content-Type": "application/json",
            "X-Agent-Signature": secret or "",
            "X-Event-Type": event_type
        }

        body = {
            "event": event_type,
            "timestamp": payload.get("timestamp"),
            "data": payload
        }

        try:
            async with session.post(url, json=body, headers=headers, timeout=5) as resp:
                if resp.status >= 400:
                    logger.warning(f"Webhook failed {resp.status}: {await resp.text()}")
                else:
                    logger.debug(f"Webhook sent to {url}: {event_type}")
        except Exception as e:
            logger.error(f"Failed to send webhook: {e}")

    async def close(self):
        if self.session:
            await self.session.close()
