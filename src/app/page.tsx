'use client'

import SimpleChat from '../components/SimpleChat'
import WalletConnectButton from '../components/WalletConnectButton'

export default function Home() {

  return (
    <main className="h-screen flex flex-col">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left side - Title */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">OmniPilot</h1>
            <p className="text-sm text-gray-500">Multi-chain Intent Executor</p>
          </div>
          
          {/* Right side - Wallet connection */}
          <div>
            <WalletConnectButton />
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-hidden flex items-center justify-center bg-gray-50">
        <div className="w-[60%] h-full">
          <SimpleChat />
        </div>
      </div>
    </main>
  )
}

