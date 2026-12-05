"""
Blockchain client.

FastAPI (Python) does not talk to Hyperledger Fabric directly - Fabric's
officially supported Gateway SDKs are Node.js/Go/Java. Instead this client
calls a small internal Node.js service (blockchain/bridge) which uses the
real `@hyperledger/fabric-gateway` SDK to submit/evaluate transactions
against the chaincode in blockchain/chaincode.

BLOCKCHAIN_MODE=simulated exists ONLY so the web app can be developed and
demoed before the Fabric network is deployed. It does not talk to any
blockchain - it deterministically fabricates a transaction id and clearly
tags every record it creates as simulated in the `status` field so nobody
can mistake it for a real, tamper-evident transaction. This must be set to
"live" for the actual FYP evaluation/demo.
"""
import hashlib
import uuid
from datetime import datetime, timezone
from typing import Any

import httpx

from app.core.config import get_settings

settings = get_settings()


class BlockchainError(Exception):
    pass


class BlockchainClient:
    def __init__(self) -> None:
        self.base_url = settings.blockchain_bridge_url
        self.api_key = settings.blockchain_bridge_api_key
        self.simulated = settings.blockchain_mode == "simulated"

    def _headers(self) -> dict[str, str]:
        return {"x-api-key": self.api_key, "Content-Type": "application/json"}

    def submit_transaction(self, tx_type: str, payload: dict[str, Any]) -> dict[str, Any]:
        """
        Submit a state-changing transaction to chaincode (e.g. CreateFIR,
        UpdateFIRStatus). Returns {"tx_id": ..., "status": ...}.
        """
        if self.simulated:
            return self._simulate(tx_type, payload)

        try:
            resp = httpx.post(
                f"{self.base_url}/transactions/{tx_type}",
                json=payload,
                headers=self._headers(),
                timeout=15.0,
            )
            resp.raise_for_status()
            return resp.json()
        except httpx.HTTPError as exc:
            raise BlockchainError(f"Fabric bridge call failed for {tx_type}: {exc}") from exc

    def evaluate_transaction(self, tx_type: str, params: dict[str, Any]) -> dict[str, Any]:
        """Read-only chaincode query (e.g. GetFIRHistory, GetAuditTrail)."""
        if self.simulated:
            return {"result": [], "simulated": True}

        try:
            resp = httpx.get(
                f"{self.base_url}/queries/{tx_type}",
                params=params,
                headers=self._headers(),
                timeout=15.0,
            )
            resp.raise_for_status()
            return resp.json()
        except httpx.HTTPError as exc:
            raise BlockchainError(f"Fabric bridge query failed for {tx_type}: {exc}") from exc

    @staticmethod
    def _simulate(tx_type: str, payload: dict[str, Any]) -> dict[str, Any]:
        seed = f"{tx_type}:{payload}:{datetime.now(timezone.utc).isoformat()}:{uuid.uuid4()}"
        fake_tx_id = "SIMULATED-" + hashlib.sha256(seed.encode()).hexdigest()[:16]
        return {"tx_id": fake_tx_id, "status": "simulated"}


blockchain_client = BlockchainClient()
