# OmniPilot

OmniPilot is a blockchain intent recognition and execution agent based on the **Model Context Protocol (MCP)**. It allows users to interact with the blockchain using natural language, automatically translating user intents into on-chain transactions.

## 🌟 Core Features

*   **Intent-Centric**: Users only need to express "I want to transfer 1 ETH to Alice" or "Swap my USDC for SOL on Solana", without worrying about underlying chains, contracts, or complex interaction logic.
*   **MCP Architecture**: Adopts the standard Model Context Protocol, decoupling intent understanding (LLM), tool execution (MCP Server), and transaction signing (Frontend).
*   **Multi-Chain Support**:
    *   **EVM Compatible Chains**: Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche, Base, etc.
    *   **Solana**: Supports native SOL transfers, SPL Token transfers, and Solana Gateway integration.
    *   **ZetaChain**: Leverages ZetaChain for seamless cross-chain interoperability.
*   **Cross-Chain Capabilities**:
    *   Cross-chain asset transfers based on ZetaChain Gateway.
    *   Cross-chain Swap (e.g., Ethereum USDC -> Solana SOL).
    *   Smart routing optimization.
*   **DeFi Integration**:
    *   Integrated AAVE v3 protocol, supporting deposit, withdraw, and other operations.

## 🏗 Architecture Design

The project adopts the **"Smart Backend, Dumb Frontend"** design philosophy:

1.  **Frontend (Next.js)**:
    *   Responsible for UI display.
    *   Manages wallet connections (Wagmi for EVM, Solana Wallet Adapter for Solana).
    *   **Only responsible for signing and sending transactions**, containing no complex business logic.
2.  **MCP Server (Node.js)**:
    *   Acts as the toolbox for the AI Agent.
    *   Parses intents and constructs transaction data (Calldata).
    *   Handles cross-chain routing and contract interaction logic.
    *   Returns standardized transaction payloads to the frontend.
3.  **Smart Contracts (Foundry)**:
    *   Universal Apps deployed on ZetaChain.
    *   Handles cross-chain message passing and asset exchange.

## 🚀 Quick Start

### Prerequisites

*   Node.js v18+
*   pnpm or npm
*   Foundry (if compiling contracts is needed)

### Installation

1.  **Clone the repository**

    ```bash
    git clone <repository-url>
    cd OmniPilot
    ```

2.  **Install dependencies**

    Root directory (Frontend):
    ```bash
    npm install
    ```

    MCP Server:
    ```bash
    cd mcp-server
    npm install
    ```

### Configuration

1.  **Environment Variables**
    Copy `.env.example` to `.env` and fill in the necessary API Keys (e.g., OpenAI, RPC nodes, etc.).

    ```bash
    cp .env.example .env
    ```

### Running the Project

You need to run both the Frontend and the MCP Server simultaneously.

1.  **Start MCP Server**

    ```bash
    cd mcp-server
    npm run dev
    ```
    The Server will run on the configured port (default 3001).

2.  **Start Frontend**

    In the project root directory:
    ```bash
    npm run dev
    ```
    Visit `http://localhost:3000`.

## 💡 Usage Examples

Enter the following commands in the chat interface:

*   **EVM Transfer**: "Transfer 0.1 ETH to 0x123..."
*   **Solana Transfer**: "Transfer 1 SOL to 8x..."
*   **Cross-Chain Transfer**: "Bridge 10 USDC from Base to this address on BSC..."
*   **Cross-Chain Swap**: "Swap 100 USDC on Ethereum for SOL on Solana"
*   **DeFi Operations**: "Deposit 1 ETH into AAVE"

## 📂 Directory Structure

*   `src/`: Next.js frontend source code.
*   `mcp-server/`: MCP Server source code, containing all blockchain tool implementations.
*   `swap/`: Smart contracts (Foundry project), containing ZetaChain cross-chain contracts.
*   `notes/`: Development logs and technical documentation.

## 📄 License

MIT