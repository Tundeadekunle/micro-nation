"use client";

import React, { useState } from "react";
import { useNation } from "@/lib/nation-context";
import { Business } from "@/lib/types";
import { Store, Plus, Star, ShoppingBag, Coins } from "lucide-react";

export function MarketDrawer() {
  const { activeNation, currentUser, createBusiness, purchaseService } = useNation();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [category, setCategory] = useState<Business["category"]>("engineering");
  const [pricePoints, setPricePoints] = useState("300");
  const [serviceUnit, setServiceUnit] = useState("per session");

  const citizenMap = new Map(activeNation.citizens.map((c) => [c.id, c]));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !tagline.trim()) return;
    createBusiness({
      name,
      tagline,
      category,
      pricePoints: Number(pricePoints) || 300,
      serviceUnit,
    });
    setName("");
    setTagline("");
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-display text-sm font-bold text-stone-900">
            Citizen Businesses & Studios
          </h4>
          <p className="text-xs text-stone-500">
            Exchange non-redeemable {activeNation.currencySymbol} for peer services &
            guild craft.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1.5 rounded-full bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-cyan-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Open Studio
        </button>
      </div>

      {/* Current User Balance Bar */}
      <div className="flex items-center justify-between rounded-xl border border-amber-300/60 bg-amber-50/80 px-3.5 py-2.5 text-xs">
        <span className="font-medium text-amber-950">
          Your Non-Redeemable Balance ({currentUser.name})
        </span>
        <span className="font-mono-num flex items-center gap-1.5 text-sm font-bold text-amber-900">
          <Coins className="h-4 w-4 text-amber-600" />
          {currentUser.points.toLocaleString()} {activeNation.currencySymbol}
        </span>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-2xl border border-cyan-300 bg-cyan-50/60 p-4"
        >
          <div className="text-xs font-bold text-cyan-900">
            Register a Citizen Business in Guild Row
          </div>
          <input
            type="text"
            required
            placeholder="Studio or service name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="What service do you offer fellow citizens?"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Business["category"])}
              className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="engineering">Engineering</option>
              <option value="design">Design</option>
              <option value="studio">Audio / Media</option>
              <option value="education">Mentorship</option>
              <option value="civic">Civic Ops</option>
            </select>
            <input
              type="number"
              min={10}
              required
              placeholder="Points price"
              value={pricePoints}
              onChange={(e) => setPricePoints(e.target.value)}
              className="font-mono-num rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="per review"
              value={serviceUnit}
              onChange={(e) => setServiceUnit(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-stone-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              Launch Business
            </button>
          </div>
        </form>
      )}

      {activeNation.businesses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-xs text-stone-500">
          No citizen businesses registered yet. Click “Open Studio” to launch the first
          service in {activeNation.name}!
        </div>
      ) : (
        <div className="space-y-3">
          {activeNation.businesses.map((biz) => {
            const owner = citizenMap.get(biz.ownerCitizenId);
            const isOwn = biz.ownerCitizenId === currentUser.id;
            return (
              <div
                key={biz.id}
                className="rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-800">
                        <Store className="h-3 w-3" /> {biz.category}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-600">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                        {biz.rating.toFixed(1)}
                      </span>
                    </div>
                    <h5 className="mt-1.5 font-display text-sm font-bold text-stone-900">
                      {biz.name}
                    </h5>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-num text-sm font-bold text-cyan-900">
                      {biz.pricePoints.toLocaleString()} {activeNation.currencySymbol}
                    </div>
                    <div className="text-[10px] text-stone-500">{biz.serviceUnit}</div>
                  </div>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  {biz.tagline}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
                  <div className="text-[11px] text-stone-500">
                    Owned by <strong className="text-stone-800">{owner?.name ?? "Citizen"}</strong> ·{" "}
                    <span className="font-mono-num">{biz.totalOrders}</span> orders ·{" "}
                    <span className="font-mono-num">
                      {biz.revenuePoints.toLocaleString()} {activeNation.currencySymbol}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => purchaseService(biz.id)}
                    className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-cyan-700"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {isOwn ? "Test Booking" : "Book Service"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
