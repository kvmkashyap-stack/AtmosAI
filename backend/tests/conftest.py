"""
Pytest configuration and event loop policy for AtmosAI.
Configures WindowsSelectorEventLoopPolicy to prevent IOCP sandbox blocks.
"""
import asyncio
import sys

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
