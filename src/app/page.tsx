'use client'

import SimpleChat from '../components/SimpleChat'
import { ConnectButton } from '@rainbow-me/rainbowkit'

export default function Home() {

  return (
    <main className="h-screen flex flex-col">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left side - Title */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">OmniPilot</h1>
          </div>
          
          {/* Right side - Wallet connection */}
          <div>
            <ConnectButton showBalance={true} chainStatus="full" accountStatus="full" />
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <SimpleChat />
      </div>
    </main>
  )
}

