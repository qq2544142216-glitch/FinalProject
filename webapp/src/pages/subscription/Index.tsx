import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { rechargeService, type RechargePackage } from '@/services/tarot'
import { useAuth } from '@/hooks/useAuth'
import { toast } from '@/lib/toast'
import { Crown, Zap, Check, Loader2, Star } from 'lucide-react'
import AppLayout from '@/components/AppLayout'

const benefits = [
  'Unlimited tarot draws',
  'Emotion-weighted AI readings',
  'Exclusive VIP badge',
  'Priority customer support',
]

const SubscriptionIndex: React.FC = () => {
  const { user, token, isPremium, quota, fetchStatus, setAuth } = useAuth()

  const [packages, setPackages] = useState<RechargePackage[]>([])
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState<number | null>(null)
  
  // Modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedPackage, setSelectedPackage] = useState<RechargePackage | null>(null)

  const loadPackages = useCallback(async () => {
    setLoading(true)
    try {
      const data = await rechargeService.getPackages()
      setPackages(data)
    } catch (e) {
      toast.error('Failed to load packages')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPackages()
  }, [loadPackages])

  const openPaymentModal = (pkg: RechargePackage) => {
    setSelectedPackage(pkg)
    setShowPaymentModal(true)
  }

  const handleSubscribe = async () => {
    if (!selectedPackage) return
    const packageId = selectedPackage.id
    setProcessing(packageId)
    try {
      // Create order
      const order = await rechargeService.createOrder(packageId)

      // Simulate payment
      const result = await rechargeService.pay(order.orderId)

      // Update user status
      const updatedUserInfo = {
        ...user,
        userType: result.userInfo.userType,
      };
      
      localStorage.setItem('user', JSON.stringify(updatedUserInfo))
      setAuth(updatedUserInfo, token)
      
      await fetchStatus()

      toast.success('Payment successful! Upgraded to VIP')
      setShowPaymentModal(false)
    } catch (e: any) {
      toast.error(e.message || 'Payment failed')
    } finally {
      setProcessing(null)
    }
  }

  const formatPrice = (price: number) => {
    return `$${price}`
  }

  const getValidityText = (pkg: RechargePackage) => {
    if (pkg.validityPeriod === -1) return 'Permanent'
    return `${pkg.validityPeriod} days`
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto relative">
        {/* Payment Modal */}
        <AnimatePresence>
          {showPaymentModal && selectedPackage && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => !processing && setShowPaymentModal(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <Zap className="w-5 h-5 text-gold" />
                      Confirm Subscription
                    </h3>
                    <button 
                      disabled={!!processing}
                      onClick={() => setShowPaymentModal(false)}
                      className="p-1 hover:bg-muted rounded-full transition-colors"
                    >
                      <Check className="w-5 h-5 rotate-45" />
                    </button>
                  </div>

                  <div className="bg-muted/50 rounded-xl p-4 mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-muted-foreground">Plan</span>
                      <span className="font-semibold">{selectedPackage.packageName}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-muted-foreground">Duration</span>
                      <span>{getValidityText(selectedPackage)}</span>
                    </div>
                    <div className="h-px bg-border my-2" />
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total</span>
                      <span className="text-gold">{formatPrice(selectedPackage.price)}</span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    {benefits.slice(0, 2).map((benefit, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="w-4 h-4 text-green-500" />
                        {benefit}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <button
                      disabled={!!processing}
                      onClick={() => setShowPaymentModal(false)}
                      className="flex-1 py-3 bg-muted hover:bg-muted/80 rounded-xl font-medium transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={!!processing}
                      onClick={handleSubscribe}
                      className="flex-1 py-3 bg-primary text-white hover:bg-secondary rounded-xl font-bold shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2"
                    >
                      {processing ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Zap className="w-4 h-4" />
                          Pay Now
                        </>
                      )}
                    </button>
                  </div>
                  
                  <p className="text-[10px] text-center text-muted-foreground mt-4">
                    Secure simulated payment. By clicking Pay Now, you agree to our Terms of Service.
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl lg:text-4xl font-serif text-primary mb-2">Subscription</h1>
          <p className="text-muted-foreground">Upgrade to VIP and unlock all features</p>
        </div>

        {/* Current status */}
        {isPremium && (
          <div className="bg-gradient-to-r from-gold/20 to-yellow-600/20 border border-gold/30 rounded-xl p-6 mb-8 text-center">
            <Crown className="w-12 h-12 text-gold mx-auto mb-3" />
            <h2 className="text-xl font-semibold text-gold mb-2">You are already a VIP member</h2>
            <p className="text-muted-foreground">Thank you for your support. Enjoy unlimited tarot readings</p>
          </div>
        )}

        {/* Benefits */}
        <div className="bg-card/50 border border-border rounded-xl p-6 mb-8">
          <h3 className="text-lg font-medium mb-4">VIP Benefits</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                  <Check className="w-4 h-4 text-primary" />
                </div>
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Packages */}
        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground mt-4">Loading packages...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`relative bg-card/50 border rounded-xl p-6 transition-all ${
                  pkg.packageType === 1 ? 'border-primary' : 'border-border hover:border-primary/50'
                }`}
              >
                {/* Recommended tag */}
                {pkg.packageType === 1 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-white text-xs rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Recommended
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold mb-2">{pkg.packageName}</h3>
                  <p className="text-sm text-muted-foreground">{getValidityText(pkg)}</p>
                </div>

                <div className="text-center mb-6">
                  <span className="text-4xl font-bold text-gold">{formatPrice(pkg.price)}</span>
                </div>

                <p className="text-sm text-muted-foreground text-center mb-6">
                  {pkg.description}
                </p>

                <button
                  onClick={() => openPaymentModal(pkg)}
                  disabled={processing === pkg.id || isPremium}
                  className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                    pkg.packageType === 1
                      ? 'bg-primary text-white hover:bg-secondary disabled:bg-primary/50'
                      : 'bg-muted text-foreground hover:bg-muted/80 disabled:opacity-50'
                  }`}
                >
                  {processing === pkg.id ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Zap className="w-5 h-5" />
                  )}
                  {isPremium ? 'Already VIP' : 'Subscribe Now'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Quota info (for non-premium) */}
        {!isPremium && (
          <div className="mt-8 bg-card/50 border border-border rounded-xl p-6">
            <h3 className="text-lg font-medium mb-4">Current Quota</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground">Used today</p>
                <p className="text-2xl font-semibold">{quota.used} / {quota.limit}</p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground">Free draws remaining</p>
                <p className="text-2xl font-semibold text-primary">{quota.remaining}</p>
              </div>
            </div>
            <div className="mt-4 bg-muted rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${Math.min((quota.used / quota.limit) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Free users get {quota.limit} draws per day
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  )
}

export default SubscriptionIndex
