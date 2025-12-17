/**
 * OmniPilot Providers
 * Wraps app with Wagmi (EVM), Solana Wallet Standard, and TanStack Query providers
 * 
 * Architecture:
 * - EVM: wagmi + viem
 * - Solana: @wallet-standard/react (auto-detects wallets, no provider needed)
 */

'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { WagmiProvider } from 'wagmi'
import { wagmiConfig } from '@/lib/walletConfig'
import { SolanaWalletProvider } from '@/contexts/SolanaWalletContext'
import { SolanaProvider } from '@/components/SolanaProvider'

export function Providers(props: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())
  
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <SolanaProvider>
          <SolanaWalletProvider>
            {props.children}
          </SolanaWalletProvider>
        </SolanaProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

