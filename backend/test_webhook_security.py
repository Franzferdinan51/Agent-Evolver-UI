
import sys
from unittest.mock import MagicMock, AsyncMock

# Mock aiohttp before importing webhook_service
mock_aiohttp = MagicMock()
sys.modules['aiohttp'] = mock_aiohttp

import unittest
from unittest.mock import patch, MagicMock
import asyncio
import os

# Ensure backend directory is in path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from webhook_service import WebhookService

class TestWebhookSecurity(unittest.IsolatedAsyncioTestCase):
    async def test_scheme_validation(self):
        service = WebhookService()
        # Should fail for non-http/https
        self.assertFalse(await service._is_safe_url("ftp://example.com/resource"))
        self.assertFalse(await service._is_safe_url("file:///etc/passwd"))
        self.assertFalse(await service._is_safe_url("gopher://example.com"))

    async def test_safe_url_public(self):
        service = WebhookService()
        # Mock _resolve_ip to return a public IP
        with patch.object(service, '_resolve_ip', return_value='8.8.8.8'):
            self.assertTrue(await service._is_safe_url("http://google.com"))
            self.assertTrue(await service._is_safe_url("https://api.example.com/v1/event"))

    async def test_unsafe_url_private(self):
        service = WebhookService()
        # Mock _resolve_ip to return private IPs
        with patch.object(service, '_resolve_ip', return_value='192.168.1.1'):
            self.assertFalse(await service._is_safe_url("http://192.168.1.1/admin"))

        with patch.object(service, '_resolve_ip', return_value='10.0.0.5'):
            self.assertFalse(await service._is_safe_url("http://internal-service"))

    async def test_unsafe_url_localhost(self):
        service = WebhookService()
        # Mock _resolve_ip to return loopback
        with patch.object(service, '_resolve_ip', return_value='127.0.0.1'):
            self.assertFalse(await service._is_safe_url("http://localhost:8000"))

        with patch.object(service, '_resolve_ip', return_value='::1'):
            self.assertFalse(await service._is_safe_url("http://[::1]:8000"))

    async def test_dns_resolution_failure(self):
        service = WebhookService()
        # Simulate DNS failure
        with patch.object(service, '_resolve_ip', side_effect=Exception("DNS Error")):
            self.assertFalse(await service._is_safe_url("http://nonexistent-domain.local"))

    async def test_send_event_integration(self):
        service = WebhookService()
        # We mock _is_safe_url to return False
        with patch.object(service, '_is_safe_url', return_value=False) as mock_check:
            await service.send_event("http://unsafe.com", "secret", "event", {})
            mock_check.assert_called_once_with("http://unsafe.com")
            # Session should not be initialized
            self.assertIsNone(service.session)

if __name__ == '__main__':
    unittest.main()
