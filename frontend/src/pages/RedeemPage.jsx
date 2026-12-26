import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  ArrowUpDown,
  X,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { getRedeemOffers, redeemOffer, getUserBalance } from "../api";

/**
 * Normalize offer objects from GET /redeem/offers into consistent UI fields.
 */
function normalizeOffer(raw) {
  return {
    offer_id: raw.offer_id || raw.id,
    partner_name: raw.partner_name || raw.partner || "Civic Partner",
    cleanup_cost: Number(raw.cleanup_cost ?? raw.cost ?? 0),
    category: raw.category || "General",
    title: raw.title || `${raw.partner_name || "Partner"} ${raw.category || "Reward"}`,
    description:
      raw.description ||
      `Redeem CleanTO utility points with ${raw.partner_name || "this partner"} (${raw.category || "Reward"}).`,
    badge: raw.badge || raw.category || "Offer",
    availability: raw.availability || "Available",
  };
}

export default function RedeemPage({ balance: propBalance, onRedeem }) {
  const [balance, setBalance] = useState(typeof propBalance === "number" ? propBalance : 0);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [redeeming, setRedeeming] = useState(false);
  const [redeemedIds, setRedeemedIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("asc");
  const [activeOfferModal, setActiveOfferModal] = useState(null);

  const loadOffersAndBalance = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [offersRes, balRes] = await Promise.all([
        getRedeemOffers(),
        getUserBalance("usr_demo").catch(() => null),
      ]);
      setOffers((offersRes || []).map(normalizeOffer));
      if (balRes && typeof balRes.balance === "number") {
        setBalance(balRes.balance);
      }
    } catch (err) {
      setLoadError(err.message || "Could not load offers from GET /redeem/offers");
      setOffers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffersAndBalance();
  }, []);

  useEffect(() => {
    if (typeof propBalance === "number" && propBalance !== balance && !redeeming) {
      setBalance(propBalance);
    }
  }, [propBalance]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(offers.map((o) => o.category).filter(Boolean)));
    return ["All", ...unique];
  }, [offers]);

  const filteredOffers = offers
    .filter((o) => {
      const matchesCategory = selectedCategory === "All" || o.category === selectedCategory;
      const matchesSearch =
        o.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.partner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => (sortOrder === "asc" ? a.cleanup_cost - b.cleanup_cost : b.cleanup_cost - a.cleanup_cost));

  const handleConfirmRedeem = async (offer) => {
    if (balance < offer.cleanup_cost) {
      toast.error("Insufficient CleanTO Balance", {
        description: `You have ${balance} CleanTO, but "${offer.title}" requires ${offer.cleanup_cost} CleanTO.`,
      });
      return;
    }

    setRedeeming(true);
    try {
      const result = await redeemOffer("usr_demo", offer.offer_id);
      const updatedBalance =
        typeof result.new_balance === "number" ? result.new_balance : balance - offer.cleanup_cost;

      setBalance(updatedBalance);
      setRedeemedIds((prev) => [...prev, offer.offer_id]);
      onRedeem?.(offer.cleanup_cost, updatedBalance);
      setActiveOfferModal(null);

      toast.success("Offer Redeemed Successfully", {
        description: `Debited ${offer.cleanup_cost} CleanTO for "${offer.title}". New balance: ${updatedBalance} CleanTO.`,
      });
    } catch (err) {
      toast.error("Redemption Rejected", {
        description: err.message || "Unable to complete redemption.",
      });
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D9DCE1] pb-6">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#E84C32] mb-1">
            Capped Exchange &middot; Live Partner Redemptions
          </div>
          <h1 className="text-3xl font-extrabold text-[#171717] tracking-tight font-sans">
            Civic Reward Marketplace
          </h1>
          <p className="text-xs text-[#525252]">
            Exchange earned CleanTO utility points for real partner offers served from GET /redeem/offers.
          </p>
        </div>

        {/* Live Balance & Refresh */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={loadOffersAndBalance}
            className="flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#171717] bg-white hover:bg-[#ECE9E2] text-[#171717] font-mono text-xs font-bold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <div className="p-3 bg-white border border-[#D9DCE1] rounded-sm font-mono text-xs flex items-center gap-3 shadow-sm">
            <span className="text-[#737373] uppercase text-[10px]">Your Balance:</span>
            <strong className="text-base text-[#171717]">{balance} CleanTO</strong>
          </div>
        </div>
      </div>

      {/* Search, Filter, and Sort Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-sm text-xs font-mono uppercase font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? "bg-[#171717] text-white"
                  : "bg-white text-[#525252] border border-[#D9DCE1] hover:border-[#171717]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#737373]" />
            <input
              type="text"
              placeholder="Search partner or offer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 border border-[#D9DCE1] rounded-sm text-xs text-[#171717] bg-white focus:outline-none focus:border-[#171717] w-52"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#D9DCE1] bg-white rounded-sm text-xs font-mono text-[#525252] hover:border-[#171717]"
          >
            <ArrowUpDown className="w-3 h-3" />
            <span>Cost: {sortOrder === "asc" ? "Low → High" : "High → Low"}</span>
          </button>
        </div>
      </div>

      {/* Loading / Error / Offers Grid */}
      {loading ? (
        <div className="border border-[#D9DCE1] bg-white p-12 rounded-sm text-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#E84C32]" />
          <h3 className="text-sm font-bold text-[#171717] font-mono">Loading Redemption Offers...</h3>
          <p className="text-xs text-[#737373]">Querying GET /redeem/offers</p>
        </div>
      ) : loadError ? (
        <div className="border border-[#B91C1C]/30 bg-[#FDF2F0] p-8 rounded-sm text-center space-y-3">
          <AlertCircle className="w-8 h-8 mx-auto text-[#B91C1C]" />
          <h3 className="text-sm font-bold text-[#171717] font-mono">Unable to Load Partner Offers</h3>
          <p className="text-xs text-[#525252] max-w-md mx-auto">{loadError}</p>
          <button
            type="button"
            onClick={loadOffersAndBalance}
            className="px-4 py-2 bg-[#171717] text-white text-xs font-mono font-bold rounded-sm hover:bg-[#E84C32]"
          >
            Retry GET /redeem/offers
          </button>
        </div>
      ) : filteredOffers.length === 0 ? (
        <div className="border-2 border-dashed border-[#D9DCE1] bg-white p-12 rounded-sm text-center space-y-2">
          <h3 className="text-sm font-bold text-[#171717]">No Matching Offers</h3>
          <p className="text-xs text-[#737373]">Try clearing your search or selecting another category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOffers.map((offer) => {
            const canAfford = balance >= offer.cleanup_cost;
            const shortfall = Math.max(0, offer.cleanup_cost - balance);
            const isRedeemed = redeemedIds.includes(offer.offer_id);

            return (
              <div
                key={offer.offer_id}
                className="border border-[#D9DCE1] bg-white rounded-sm p-6 flex flex-col justify-between hover:border-[#171717] transition-all shadow-sm space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2 font-mono text-[10px]">
                    <span className="text-[#E84C32] font-bold uppercase">{offer.partner_name}</span>
                    <span className="px-2 py-0.5 rounded-sm bg-[#ECE9E2] text-[#525252] uppercase">
                      {offer.category}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#171717] font-sans">{offer.title}</h3>
                  <p className="text-xs text-[#525252] leading-relaxed">{offer.description}</p>

                  <div className="text-[11px] font-mono text-[#737373] space-y-0.5 pt-1">
                    <div>
                      Offer ID: <span className="text-[#171717]">{offer.offer_id}</span>
                    </div>
                    <div>
                      Status:{" "}
                      <span className={isRedeemed ? "text-[#4D5737] font-bold" : "text-[#171717]"}>
                        {isRedeemed ? "Redeemed" : offer.availability}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Price & Action */}
                <div className="pt-4 border-t border-[#D9DCE1] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#737373] block">Cost</span>
                    <strong className="text-lg font-mono text-[#171717]">
                      {offer.cleanup_cost} CleanTO
                    </strong>
                  </div>

                  {isRedeemed ? (
                    <span className="px-3 py-2 rounded-sm text-xs font-mono font-bold uppercase bg-[#F0F2EB] text-[#4D5737] border border-[#66724B]/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Redeemed
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => setActiveOfferModal(offer)}
                      title={canAfford ? "Redeem offer" : `Need ${shortfall} more CleanTO`}
                      className={`px-4 py-2 rounded-sm text-xs font-mono font-bold uppercase tracking-wider transition-colors ${
                        canAfford
                          ? "bg-[#171717] hover:bg-[#E84C32] text-white"
                          : "bg-[#FDF2F0] text-[#B91C1C] cursor-not-allowed border border-[#B91C1C]/30"
                      }`}
                    >
                      {canAfford ? "Redeem" : `Need +${shortfall}`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      {activeOfferModal && (
        <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#171717] rounded-sm max-w-md w-full p-6 space-y-5 shadow-2xl text-left font-sans">
            <div className="flex items-center justify-between border-b border-[#D9DCE1] pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase text-[#E84C32] font-bold block">
                  Confirm Redemption Transaction
                </span>
                <h3 className="text-lg font-bold text-[#171717]">{activeOfferModal.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveOfferModal(null)}
                className="text-[#737373] hover:text-[#171717]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-[#F7F5F0] border border-[#D9DCE1] rounded-sm space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-[#525252]">Partner Sponsor:</span>
                <strong className="text-[#171717]">{activeOfferModal.partner_name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525252]">Redemption Cost:</span>
                <strong className="text-[#E84C32]">{activeOfferModal.cleanup_cost} CleanTO</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525252]">Balance After:</span>
                <strong className="text-[#171717]">
                  {balance - activeOfferModal.cleanup_cost} CleanTO
                </strong>
              </div>
            </div>

            <p className="text-xs text-[#525252] leading-relaxed">
              Confirming will call <code className="font-mono">POST /redeem</code> and deduct{" "}
              {activeOfferModal.cleanup_cost} CleanTO from your balance.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={redeeming}
                onClick={() => setActiveOfferModal(null)}
                className="px-4 py-2 border border-[#D9DCE1] text-xs font-mono font-bold text-[#525252] hover:bg-[#ECE9E2] rounded-sm"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={redeeming || balance < activeOfferModal.cleanup_cost}
                onClick={() => handleConfirmRedeem(activeOfferModal)}
                className="px-5 py-2 bg-[#E84C32] hover:bg-[#D03C24] text-white text-xs font-mono font-bold uppercase rounded-sm transition-colors shadow-sm disabled:opacity-50"
              >
                {redeeming ? "Processing..." : "Confirm & Debit Balance"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
