"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ApiError, placeOrder } from "@/lib/api";
import { saveOrderReceipt } from "@/lib/orderStorage";
import { formatPrice, isValidEmail, isValidPhone } from "@/utils";
import BookCoverImage from "./BookCoverImage";

type PaymentMethod = "pay_on_delivery" | "paystack";

interface PhotonFeature {
  properties?: {
    name?: string;
    housenumber?: string;
    street?: string;
    district?: string;
    city?: string;
    state?: string;
    country?: string;
  };
}

function formatPhotonAddress(props?: PhotonFeature["properties"]): string {
  if (!props) return "";
  const streetLine = [props.housenumber, props.street].filter(Boolean).join(" ");
  const parts = [
    props.name && props.name !== props.street ? props.name : "",
    streetLine,
    props.district,
    props.city,
    props.state,
    props.country,
  ].filter(Boolean);
  return Array.from(new Set(parts)).join(", ");
}

export default function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, isHydrated, updateQuantity, removeItem, clearCart } =
    useCart();

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("pay_on_delivery");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [redirectTarget, setRedirectTarget] = useState<"paystack" | "receipt" | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"customerName" | "email" | "phone" | "address", string>>
  >({});
  const [addressSuggestions, setAddressSuggestions] = useState<string[]>([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const skipAutocompleteRef = useRef(false);
  const addressContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        addressContainerRef.current &&
        !addressContainerRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (skipAutocompleteRef.current) {
      skipAutocompleteRef.current = false;
      return;
    }

    const query = address.trim();
    if (query.length < 3) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingAddress(true);
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { features?: PhotonFeature[] };
        const suggestions = Array.from(
          new Set(
            (data.features ?? [])
              .map((f) => formatPhotonAddress(f.properties))
              .filter(Boolean)
          )
        );
        setAddressSuggestions(suggestions);
        setShowSuggestions(suggestions.length > 0);
      } catch {
        // Ignore abort or network errors; manual address entry still works
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchingAddress(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [address]);

  const clearFieldError = (field: keyof typeof fieldErrors) => {
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const validateForm = () => {
    const errors: typeof fieldErrors = {};
    if (!customerName.trim()) {
      errors.customerName = "Please enter your full name.";
    }
    if (!email.trim()) {
      errors.email = "Email address is required.";
    } else if (!isValidEmail(email)) {
      errors.email = "Enter a valid email address.";
    }
    if (!phone.trim()) {
      errors.phone = "Phone number is required.";
    } else if (!isValidPhone(phone)) {
      errors.phone = "Enter a valid phone number (7–15 digits).";
    }
    if (!address.trim()) {
      errors.address = "Delivery address is required.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-4xl animate-pulse space-y-6">
        <div className="h-10 w-48 rounded-xl bg-surface-muted" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 h-96 rounded-3xl bg-surface-muted" />
          <div className="lg:col-span-5 h-72 rounded-3xl bg-surface-muted" />
        </div>
      </div>
    );
  }

  if (redirectTarget) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border-subtle bg-surface-card p-10 text-center shadow-xs">
        <Loader2
          className="mx-auto h-8 w-8 animate-spin text-brand-pink-dark"
          aria-hidden="true"
        />
        <h1 className="mt-4 font-serif text-2xl text-ink">
          {redirectTarget === "paystack"
            ? "Redirecting to Paystack..."
            : "Opening your order receipt..."}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Please wait while we take you to complete your order.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border-subtle bg-surface-card p-10 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-pink text-brand-pink-dark">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-2xl text-ink">Your basket is empty</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Add a few books from our shelf before heading to checkout.
        </p>
        <Link
          href="/#catalog"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-pink-dark px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-pink-dark/90"
        >
          Browse Shelf
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      const order = await placeOrder({
        customer_name: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        ...(note.trim() ? { note: note.trim() } : {}),
        payment_method: paymentMethod,
        items: items.map((item) => ({
          book_id: item.bookId,
          quantity: item.quantity,
        })),
      });

      const redirectUrl =
        order.checkout_url || order.authorization_url || order.payment_url;

      setRedirectTarget(
        paymentMethod === "paystack" && redirectUrl ? "paystack" : "receipt"
      );
      saveOrderReceipt(order);
      clearCart();

      if (paymentMethod === "paystack" && redirectUrl) {
        window.location.href = redirectUrl;
        return;
      }

      router.push(`/orders/${order.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "insufficient_stock") {
          setErrorMessage(
            err.message ||
              "One or more books in your basket do not have enough stock left. Please adjust your quantities and try again."
          );
        } else if (err.code === "book_unavailable") {
          setErrorMessage(
            err.message ||
              "One of the books in your basket is currently unavailable. Please remove it to continue."
          );
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage(
          "We could not submit your order right now. Please check your connection and try again."
        );
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-pink-dark">
          Checkout
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl text-ink">
          Complete your order
        </h1>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">Unable to place order</p>
            <p className="mt-0.5 text-rose-700">{errorMessage}</p>
          </div>
        </div>
      )}

      <form
        id="checkout-form"
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start"
      >
        {/* Left: Customer & Delivery Form */}
        <div className="lg:col-span-7 space-y-6 rounded-3xl border border-border-subtle bg-surface-card p-6 sm:p-8 shadow-xs">
          <div>
            <h2 className="font-serif text-xl text-ink">Delivery Details</h2>
            <p className="mt-1 text-xs text-ink-muted">
              We&apos;ll send order updates to your email and phone.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="customer_name"
                className="block text-xs font-semibold text-ink-secondary mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="customer_name"
                name="customer_name"
                type="text"
                required
                aria-invalid={Boolean(fieldErrors.customerName)}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  clearFieldError("customerName");
                }}
                placeholder="Adaeze Okafor"
                className={`w-full rounded-xl border bg-background px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
                  fieldErrors.customerName
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-border-subtle focus:border-brand-pink-dark"
                }`}
              />
              {fieldErrors.customerName && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.customerName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-ink-secondary mb-1.5"
              >
                Email Address *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                required
                aria-invalid={Boolean(fieldErrors.email)}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                placeholder="you@example.com"
                className={`w-full rounded-xl border bg-background px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
                  fieldErrors.email
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-border-subtle focus:border-brand-pink-dark"
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-xs font-semibold text-ink-secondary mb-1.5"
              >
                Phone Number *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                aria-invalid={Boolean(fieldErrors.phone)}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, ""));
                  clearFieldError("phone");
                }}
                placeholder="08000000000"
                className={`w-full rounded-xl border bg-background px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
                  fieldErrors.phone
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-border-subtle focus:border-brand-pink-dark"
                }`}
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
              )}
            </div>

            <div ref={addressContainerRef} className="relative sm:col-span-2">
              <label
                htmlFor="address"
                className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary mb-1.5"
              >
                <span>Delivery Address *</span>
                {isSearchingAddress && (
                  <Loader2 className="h-3 w-3 animate-spin text-ink-subtle" aria-hidden="true" />
                )}
              </label>
              <textarea
                id="address"
                name="address"
                rows={3}
                required
                autoComplete="street-address"
                aria-invalid={Boolean(fieldErrors.address)}
                value={address}
                onChange={(e) => {
                  const nextValue = e.target.value;
                  setAddress(nextValue);
                  clearFieldError("address");
                  if (nextValue.trim().length < 3) {
                    setAddressSuggestions([]);
                    setShowSuggestions(false);
                    setIsSearchingAddress(false);
                  }
                }}
                onFocus={() => {
                  if (addressSuggestions.length > 0) setShowSuggestions(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setShowSuggestions(false);
                }}
                placeholder="Street address, area, city, and state"
                className={`w-full rounded-xl border bg-background px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
                  fieldErrors.address
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-border-subtle focus:border-brand-pink-dark"
                }`}
              />
              {showSuggestions && addressSuggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Address suggestions"
                  className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-border-subtle bg-surface-card py-1 shadow-md"
                >
                  {addressSuggestions.map((suggestion) => (
                    <li key={suggestion} role="option" aria-selected={address === suggestion}>
                      <button
                        type="button"
                        onClick={() => {
                          skipAutocompleteRef.current = true;
                          setAddress(suggestion);
                          clearFieldError("address");
                          setShowSuggestions(false);
                        }}
                        className="flex w-full items-start gap-2 px-3.5 py-2 text-left text-xs text-ink transition hover:bg-brand-pink/35"
                      >
                        <MapPin
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-pink-dark"
                          aria-hidden="true"
                        />
                        <span>{suggestion}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {fieldErrors.address && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.address}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="note"
                className="block text-xs font-semibold text-ink-secondary mb-1.5"
              >
                Order Note <span className="font-normal text-ink-subtle">(Optional)</span>
              </label>
              <input
                id="note"
                name="note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Call on arrival, or pickup at Jos shop"
                className="w-full rounded-xl border border-border-subtle bg-background px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-pink-dark focus:outline-none"
              />
            </div>
          </div>

        </div>

        {/* Right: Order Summary & Payment Method */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-border-subtle bg-surface-card p-6 sm:p-7 shadow-xs">
            <h2 className="font-serif text-xl text-ink mb-4">Order Summary</h2>

          <ul className="max-h-72 overflow-y-auto divide-y divide-border-subtle pr-1">
            {items.map((item) => (
              <li key={item.bookId} className="flex gap-3.5 py-3.5 first:pt-0">
                <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-brand-pink">
                  <BookCoverImage
                    src={item.imageUrl}
                    alt={item.title}
                    sizes="48px"
                    className="object-cover"
                    fallbackText=""
                    iconClassName="h-4 w-4 text-ink-muted"
                    fallbackClassName="flex h-full w-full items-center justify-center bg-brand-pink"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
                  <p className="truncate text-xs text-ink-muted">{item.author}</p>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-ink-secondary">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                        className="h-5 w-5 rounded border border-border-subtle text-center hover:bg-surface-muted"
                        aria-label={`Decrease ${item.title}`}
                      >
                        -
                      </button>
                      <span className="w-5 text-center font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        className="h-5 w-5 rounded border border-border-subtle text-center hover:bg-surface-muted disabled:opacity-40"
                        aria-label={`Increase ${item.title}`}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.bookId)}
                        className="ml-1 text-ink-subtle hover:text-rose-600"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-brand-gold">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-border-subtle pt-4 space-y-2">
            <div className="flex items-center justify-between text-sm text-ink-secondary">
              <span>Items</span>
              <span>{items.reduce((sum, i) => sum + i.quantity, 0)}</span>
            </div>
            <div className="flex items-baseline justify-between pt-2 border-t border-border-subtle">
              <span className="text-sm font-semibold text-ink">Total</span>
              <span className="text-2xl font-extrabold text-ink">
                {formatPrice(subtotal)}
              </span>
            </div>
          </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-border-subtle bg-surface-card p-6 sm:p-7 shadow-xs space-y-5">
            <div>
              <h2 className="font-serif text-xl text-ink mb-3">Payment Method</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    paymentMethod === "pay_on_delivery"
                      ? "border-brand-pink-dark bg-brand-pink/35"
                      : "border-border-subtle bg-background hover:border-ink/30"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="pay_on_delivery"
                    checked={paymentMethod === "pay_on_delivery"}
                    onChange={() => setPaymentMethod("pay_on_delivery")}
                    className="mt-1 accent-brand-pink-dark"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <Truck className="h-4 w-4 text-brand-pink-dark" aria-hidden="true" />
                      <span>Pay on Delivery</span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      Pay with cash or transfer when your books arrive.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    paymentMethod === "paystack"
                      ? "border-brand-pink-dark bg-brand-pink/35"
                      : "border-border-subtle bg-background hover:border-ink/30"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="paystack"
                    checked={paymentMethod === "paystack"}
                    onChange={() => setPaymentMethod("paystack")}
                    className="mt-1 accent-brand-pink-dark"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <CreditCard className="h-4 w-4 text-brand-pink-dark" aria-hidden="true" />
                      <span>Pay with Paystack</span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      Instant card, bank transfer, or USSD checkout.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-pink-dark px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-pink-dark/90 disabled:opacity-60 active:scale-[0.99]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Placing Order...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {paymentMethod === "paystack"
                      ? `Pay ${formatPrice(subtotal)} with Paystack`
                      : `Place Order (${formatPrice(subtotal)})`}
                  </span>
                </>
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
