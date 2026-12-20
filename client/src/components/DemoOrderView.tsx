"use client";

import { Link } from "react-router-dom";
import { useId, useRef, useState } from "react";
import { Camera, CircleCheck, LoaderCircle, Pill, Plus, ShoppingBasket, TriangleAlert } from "lucide-react";
import { app, type AppData, type Order } from "@/lib/store";
import { simulate, STORES, type StoreKind } from "@/lib/mockData";
import { t, type AppKey } from "@/lib/i18n/app";
import { Shell } from "./AppShell";
import { DemoContact } from "./DemoContact";
import { Btn } from "./ui";

const GROCERY_CHIPS = ["g_rice", "g_dal", "g_milk", "g_veg", "g_fruit", "g_basics"] as const;

function orderId(kind: StoreKind) {
  return `SZ-${kind === "medicine" ? "M" : "G"}${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`;
}

/** Shared card for a placed demo order (used here and on My trips). */
export function OrderCard({ order, data, onCancel }: { order: Order; data: AppData; onCancel?: () => void }) {
  const lang = data.settings.lang;
  const store = STORES[order.kind];
  const Icon = order.kind === "medicine" ? Pill : ShoppingBasket;
  const active = order.status === "active";
  return (
    <div className={`rounded-3xl border-2 p-4 ${active ? "border-ok/40 bg-card" : "border-line bg-paper opacity-80"}`}>
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Icon className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold">{t(lang, order.kind === "medicine" ? "svcMedicine" : "svcGroceries")}</p>
            <span className={`rounded-full px-3 py-0.5 text-sm font-bold ${active ? "bg-ok-soft text-ok" : "bg-danger-soft text-danger"}`}>
              {active ? t(lang, "active") : t(lang, "cancelledTrip")}
            </span>
          </div>
          <p className="mt-1 break-words">{order.items}</p>
          <p className="text-sm text-muted">
            {t(lang, "store")}: {store.name} · {t(lang, "deliverTo")}: {order.address} · {t(lang, order.slot)}
          </p>
          <p className="font-mono text-sm font-bold">
            <span className="sr-only">{t(lang, "orderId")}: </span>
            {order.id}
          </p>
          {active && <DemoContact lang={lang} role={t(lang, "deliveryPartner")} name={store.partner} phone={store.phone} />}
        </div>
      </div>
      {active && onCancel && (
        <Btn variant="danger" className="mt-3 w-full" onClick={onCancel}>
          {t(lang, "cancelOrder")}
        </Btn>
      )}
    </div>
  );
}

/**
 * Medicine and grocery delivery. Real providers are not connected, so the page says so
 * up front and places a clearly labelled demo order with a demo store and delivery partner.
 */
export function DemoOrderView({ data, kind }: { data: AppData; kind: StoreKind }) {
  const lang = data.settings.lang;
  const [items, setItems] = useState(kind === "medicine" && data.profile.medical.medicines ? data.profile.medical.medicines : "");
  const [address, setAddress] = useState(t(lang, "homeAddress"));
  const [slot, setSlot] = useState<Order["slot"]>("todayEvening");
  const [photo, setPhoto] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<Order | null>(null);
  const itemsRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const errId = useId();
  const store = STORES[kind];
  const Icon = kind === "medicine" ? Pill : ShoppingBasket;

  const addChip = (label: string) => setItems((v) => (v.trim() ? `${v.trim()}, ${label}` : label));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.trim()) {
      setError(true);
      itemsRef.current?.focus();
      return;
    }
    setError(false);
    setBusy(true);
    // Simulated provider call: 1-second latency, like every other demo service.
    const order = await simulate<Order>({
      id: orderId(kind),
      at: Date.now(),
      kind,
      items: items.trim(),
      address: address.trim() || t(lang, "homeAddress"),
      slot,
      status: "active",
    });
    app.addOrder(order);
    setBusy(false);
    setPlaced(order);
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  return (
    <Shell data={data}>
      <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight">
        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
          <Icon className="h-6 w-6" />
        </span>
        {t(lang, kind === "medicine" ? "svcMedicine" : "svcGroceries")}
        <span className="rounded-full bg-accent-soft px-3 py-1 text-sm font-bold">{t(lang, "demoBadge")}</span>
      </h1>
      <p role="note" className="flex items-start gap-2 rounded-2xl border border-accent bg-accent-soft p-3 font-semibold">
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        {t(lang, kind === "medicine" ? "medUnavailable" : "groUnavailable")}
      </p>

      {placed ? (
        <section aria-labelledby="placed-h" className="space-y-4">
          <h2 id="placed-h" ref={resultRef} tabIndex={-1} className="flex items-center gap-2 text-2xl font-bold text-ok outline-none">
            <CircleCheck className="h-7 w-7" aria-hidden="true" /> {t(lang, "orderPlaced")}
          </h2>
          <p className="text-lg">{t(lang, "arrivesIn", { n: String(store.etaMin) })}</p>
          <OrderCard order={placed} data={data} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Btn onClick={() => { setPlaced(null); setItems(""); }}>
              <Plus className="h-5 w-5" aria-hidden="true" /> {t(lang, "anotherOrder")}
            </Btn>
            <Link to="/trips" className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-brand px-4 font-bold text-white hover:bg-brand-dark">
              {t(lang, "myOrders")}
            </Link>
          </div>
        </section>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <label className="block">
            <span className="mb-1 block text-lg font-semibold">{t(lang, "whatNeed")} *</span>
            <textarea
              ref={itemsRef}
              rows={3}
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder={t(lang, kind === "medicine" ? "medHint" : "groHint")}
              aria-invalid={error}
              aria-describedby={error ? errId : undefined}
              className={`w-full rounded-2xl border-2 bg-card p-3 text-lg ${error ? "border-danger" : "border-line"}`}
            />
            {error && (
              <span id={errId} className="mt-1 flex items-center gap-1.5 font-semibold text-danger">
                <TriangleAlert className="h-4 w-4" aria-hidden="true" /> {t(lang, "itemsRequired")}
              </span>
            )}
          </label>

          <div>
            <p className="mb-2 font-semibold">{t(lang, "quickAdd")}</p>
            <div className="flex flex-wrap gap-2">
              {(kind === "groceries" ? GROCERY_CHIPS : (["m_refill"] as const)).map((k) => (
                <Btn key={k} onClick={() => addChip(t(lang, k as AppKey))}>
                  <Plus className="h-4 w-4" aria-hidden="true" /> {t(lang, k as AppKey)}
                </Btn>
              ))}
            </div>
          </div>

          {kind === "medicine" && (
            <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-line bg-card px-4 font-semibold hover:border-brand">
              <Camera className="h-5 w-5 text-brand" aria-hidden="true" />
              {t(lang, "prescription")}
              {photo && <CircleCheck className="h-5 w-5 text-ok" aria-label="added" />}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => setPhoto(!!e.target.files?.length)} />
            </label>
          )}

          <label className="block">
            <span className="mb-1 block text-lg font-semibold">{t(lang, "deliverTo")}</span>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="min-h-14 w-full rounded-2xl border-2 border-line bg-card px-4 text-lg" />
          </label>

          <fieldset>
            <legend className="mb-2 text-lg font-semibold">{t(lang, "when")}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(["todayEvening", "tomorrowMorning"] as const).map((s) => (
                <label key={s} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 font-semibold ${slot === s ? "border-brand bg-brand-soft" : "border-line bg-card"}`}>
                  <input type="radio" name="slot" className="h-5 w-5 accent-brand" checked={slot === s} onChange={() => setSlot(s)} />
                  {t(lang, s)}
                </label>
              ))}
            </div>
          </fieldset>

          <p className="text-sm text-muted">{t(lang, "store")}: {store.name}</p>
          <Btn type="submit" variant="primary" className="w-full py-4 text-lg" disabled={busy}>
            {busy ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
            {busy ? t(lang, "placing") : t(lang, "placeDemoOrder")}
          </Btn>
          <p role="status" aria-live="polite" className="sr-only">{busy ? t(lang, "placing") : ""}</p>
        </form>
      )}
    </Shell>
  );
}
