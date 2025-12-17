/**
 * Use Balance Hook
 * Fetches and formats wallet balance for current chain
 */

'use client'

import { useEffect, useState } from 'react'
import { useAccount, useBalance } from 'wagmi'
import { useSolanaWallet } from '@/contexts/SolanaWalletContext'
import { Connection, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js'
import { SOLANA_RPC } from '@/lib/rpcConfig'

export function useWalletBalance() {
  const [formattedBalance, setFormattedBalance] = useState<string>('0.00')
  const [balanceSymbol, setBalanceSymbol] = useState<string>('ETH')
  
  // EVM balance
  const { address: evmAddress, isConnected: evmConnected, chain } = useAccount()
  const { data: evmBalance } = useBalance({
    address: evmAddress,
  })
  
  // Solana balance
  const { address: solanaAddress, isConnected: solanaConnected } = useSolanaWallet()
  const [solanaBalance, setSolanaBalance] = useState<number | null>(null)

  // Fetch Solana balance
  useEffect(() => {
    if (!solanaConnected || !solanaAddress) {
      setSolanaBalance(null)
      return
    }

    const fetchSolanaBalance = async () => {
      try {
        const connection = new Connection(SOLANA_RPC.mainnet, {
          commitment: 'confirmed',
          confirmTransactionInitialTimeout: 30000,
        })
        const publicKey = new PublicKey(solanaAddress)
        const balance = await connection.getBalance(publicKey)
        setSolanaBalance(balance / LAMPORTS_PER_SOL)
      } catch (error) {
        console.error('Failed to fetch Solana balance:', error)
        setSolanaBalance(0)
      }
    }

    fetchSolanaBalance()
    const interval = setInterval(fetchSolanaBalance, 10000) // Refresh every 10s

    return () => clearInterval(interval)
  }, [solanaAddress, solanaConnected])

  // Format balance - Solana takes priority if connected
  useEffect(() => {
    if (solanaConnected && solanaBalance !== null) {
      setFormattedBalance(solanaBalance.toFixed(4))
      setBalanceSymbol('SOL')
    } else if (evmConnected && evmBalance) {
      const balance = parseFloat(evmBalance.formatted)
      setFormattedBalance(balance.toFixed(4))
      setBalanceSymbol(evmBalance.symbol)
    } else {
      setFormattedBalance('0.00')
      setBalanceSymbol('ETH')
    }
  }, [evmBalance, evmConnected, solanaBalance, solanaConnected])

  return {
    balance: formattedBalance,
    symbol: balanceSymbol,
    displayBalance: `${formattedBalance} ${balanceSymbol}`,
  }
}
