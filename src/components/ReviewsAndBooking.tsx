import React, { useEffect, useState } from 'react';
import { Calendar, Check, MapPin, Star, Trash2, Users } from 'lucide-react';
import {
  AUDIO_LANGUAGES,
  INITIAL_REVIEWS,
  TOUR_PACKAGES,
  VisitorReview,
} from '../data/kaliademData';

interface BookingRecord {
  id: string;
  packageName: string;
  date: string;
  timeSlot: string;
  jeeps: number;
  language: string;
  guestName: string;
  contact: string;
  totalIdr: number;
  createdAt: string;
}

const REVIEWS_STORAGE_KEY = 'kaliadem_visitor_reviews_v1';
const BOOKINGS_STORAGE_KEY = 'kaliadem_tour_bookings_v1';

function formatIdr(amount: number): string {
  return `IDR ${amount.toLocaleString('en-US')}`;
}

export const ReviewsAndBooking: React.FC = () => {
  // Reviews State (localStorage persisted)
  const [reviews, setReviews] = useState<VisitorReview[]>(() => {
    try {
      const saved = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_REVIEWS;
  });
  const [reviewFilter, setReviewFilter] = useState<'all' | VisitorReview['visitType']>('all');
  const [authorName, setAuthorName] = useState('');
  const [authorOrigin, setAuthorOrigin] = useState('');
  const [visitType, setVisitType] = useState<VisitorReview['visitType']>('Jeep Lava Tour');
  const [rating, setRating] = useState<number>(5);
  const [commentText, setCommentText] = useState('');
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  // Tour Booking State (localStorage persisted)
  const [selectedPkgId, setSelectedPkgId] = useState<string>(TOUR_PACKAGES[1].id);
  const [tourDate, setTourDate] = useState<string>('2026-12-20');
  const [timeSlot, setTimeSlot] = useState<string>('08:00 WIB · Morning Light');
  const [jeepCount, setJeepCount] = useState<number>(1);
  const [guideLang, setGuideLang] = useState<string>('English');
  const [guestName, setGuestName] = useState<string>('');
  const [guestContact, setGuestContact] = useState<string>('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // ignore
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  const selectedPkg =
    TOUR_PACKAGES.find((p) => p.id === selectedPkgId) || TOUR_PACKAGES[0];
  const totalIdr = selectedPkg.priceIdr * jeepCount;

  const filteredReviews = reviews.filter((r) =>
    reviewFilter === 'all' ? true : r.visitType === reviewFilter
  );

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !commentText.trim()) {
      setReviewNotice('Please enter your name and reflection before submitting.');
      return;
    }
    const nextReview: VisitorReview = {
      id: `rev-${Date.now()}`,
      author: authorName.trim(),
      origin: authorOrigin.trim() || 'Visitor',
      visitType,
      rating,
      date: 'Dec 2026',
      comment: commentText.trim(),
    };
    setReviews((prev) => [nextReview, ...prev]);
    setAuthorName('');
    setAuthorOrigin('');
    setCommentText('');
    setRating(5);
    setReviewNotice('Thank you—your memorial reflection has been added to the visitor log.');
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestContact.trim() || !tourDate) {
      setBookingError('Please fill in your name, contact details, and preferred tour date.');
      return;
    }
    setBookingError(null);
    const code = `KLD-${Math.floor(100000 + Math.random() * 900000)}`;
    const record: BookingRecord = {
      id: code,
      packageName: selectedPkg.name,
      date: tourDate,
      timeSlot,
      jeeps: jeepCount,
      language: guideLang,
      guestName: guestName.trim(),
      contact: guestContact.trim(),
      totalIdr,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setBookings((prev) => [record, ...prev]);
    setGuestName('');
    setGuestContact('');
  };

  const handleRemoveBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <section id="visit" className="bg-[#F7F4EE]">
      <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        {/* Operational Utility Bar */}
        <div className="mb-14 border border-[#D6CEBE] bg-[#FBF9F5] px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#44403C]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1C1917]">
              <MapPin className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
              <span>Kaliadem Hamlet, Kepuharjo, Cangkringan, Sleman, Yogyakarta</span>
            </span>
            <span aria-hidden="true" className="text-[#D6CEBE]">|</span>
            <span className="font-mono tabular-nums">Open Daily: 05:00 – 17:00 WIB</span>
          </div>
          <span className="text-[#57534E]">
            Bring a jacket for dawn departures and a flashlight for interior chamber viewing.
          </span>
        </div>

        {/* PART A: GUIDED JEEP LAVA TOUR BOOKING */}
        <div id="book-tour" className="mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D6CEBE] pb-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A3412] font-medium mb-2">
                Guided Expeditions
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                Book a Guided Merapi Jeep Lava Tour
              </h2>
            </div>
            <p className="text-sm text-[#57534E] max-w-md">
              Select a historical route departing from Cangkringan basecamp with local Kepuharjo drivers trained in Merapi history.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Route Cards */}
            <div className="lg:col-span-6 space-y-4">
              {TOUR_PACKAGES.map((pkg) => {
                const selected = pkg.id === selectedPkgId;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`w-full text-left border p-5 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#9A3412] bg-[#FBF9F5]'
                        : 'border-[#D6CEBE] bg-[#EBE6DF]/50 hover:bg-[#FBF9F5]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-xs text-[#78716C] tabular-nums">
                          {pkg.duration} · {pkg.capacityNote}
                        </p>
                        <h3 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                          {pkg.name}
                        </h3>
                      </div>
                      <p className="font-mono text-base font-semibold text-[#9A3412] tabular-nums shrink-0">
                        {formatIdr(pkg.priceIdr)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                      {pkg.summary}
                    </p>
                    <p className="mt-3 text-xs text-[#44403C]">
                      <span className="font-medium text-[#1C1917]">Stops: </span>
                      {pkg.stops.join(' · ')}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Reservation Form & Voucher Output */}
            <div className="lg:col-span-6 space-y-6">
              <form
                onSubmit={handleBookingSubmit}
                className="border border-[#D6CEBE] bg-[#FBF9F5] p-6 sm:p-8 space-y-4"
              >
                <div className="border-b border-[#EBE6DF] pb-4">
                  <p className="text-[11px] uppercase tracking-widest text-[#9A3412] font-medium">
                    Tour Reservation Request
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                    {selectedPkg.name}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="tour-date"
                      className="block text-xs font-medium text-[#44403C] mb-1.5"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="tour-date"
                      type="date"
                      value={tourDate}
                      onChange={(e) => setTourDate(e.target.value)}
                      className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm text-[#1C1917] rounded-md focus:border-[#9A3412] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tour-time"
                      className="block text-xs font-medium text-[#44403C] mb-1.5"
                    >
                      Departure Window
                    </label>
                    <select
                      id="tour-time"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm text-[#1C1917] rounded-md focus:border-[#9A3412] focus:outline-none"
                    >
                      <option value="04:30 WIB · Sunrise">04:30 WIB · Sunrise</option>
                      <option value="08:00 WIB · Morning Light">08:00 WIB · Morning Light</option>
                      <option value="14:00 WIB · Afternoon">14:00 WIB · Afternoon</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="jeep-count"
                      className="block text-xs font-medium text-[#44403C] mb-1.5"
                    >
                      Number of Willys Jeeps (Max 4/Jeep)
                    </label>
                    <select
                      id="jeep-count"
                      value={jeepCount}
                      onChange={(e) => setJeepCount(Number(e.target.value))}
                      className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm text-[#1C1917] rounded-md focus:border-[#9A3412] focus:outline-none"
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Jeep' : 'Jeeps'} (up to {n * 4} guests)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="guide-lang"
                      className="block text-xs font-medium text-[#44403C] mb-1.5"
                    >
                      Guide / Audio Language
                    </label>
                    <select
                      id="guide-lang"
                      value={guideLang}
                      onChange={(e) => setGuideLang(e.target.value)}
                      className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm text-[#1C1917] rounded-md focus:border-[#9A3412] focus:outline-none"
                    >
                      {AUDIO_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.label}>
                          {l.label} ({l.nativeLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="guest-name"
                      className="block text-xs font-medium text-[#44403C] mb-1.5"
                    >
                      Lead Visitor Name
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      placeholder="e.g. Nadia Putri"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm text-[#1C1917] rounded-md focus:border-[#9A3412] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="guest-contact"
                      className="block text-xs font-medium text-[#44403C] mb-1.5"
                    >
                      Email or WhatsApp Number
                    </label>
                    <input
                      id="guest-contact"
                      type="text"
                      placeholder="e.g. nadia@example.com"
                      value={guestContact}
                      onChange={(e) => setGuestContact(e.target.value)}
                      className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm text-[#1C1917] rounded-md focus:border-[#9A3412] focus:outline-none"
                    />
                  </div>
                </div>

                {bookingError && (
                  <p className="text-xs font-medium text-[#9A3412]" role="alert">
                    {bookingError}
                  </p>
                )}

                <div className="pt-4 border-t border-[#EBE6DF] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-[#78716C]">
                      Estimated Total (Pay at Basecamp)
                    </p>
                    <p className="font-mono text-xl font-semibold text-[#1C1917] tabular-nums">
                      {formatIdr(totalIdr)}
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium bg-[#9A3412] hover:bg-[#7C2D12] text-[#FBF9F5] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Confirm Tour Reservation
                  </button>
                </div>
              </form>

              {/* Saved Booking Passes */}
              {bookings.length > 0 && (
                <div className="border border-[#D6CEBE] bg-[#FBF9F5] p-5 space-y-3">
                  <p className="text-xs uppercase tracking-widest text-[#14532D] font-medium flex items-center gap-1.5">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Your Reserved Tour Passes ({bookings.length})</span>
                  </p>
                  <div className="divide-y divide-[#EBE6DF]">
                    {bookings.map((b) => (
                      <div key={b.id} className="py-3 flex items-start justify-between gap-4 text-sm">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-[#9A3412]">
                              {b.id}
                            </span>
                            <span aria-hidden="true" className="text-[#78716C]">·</span>
                            <span className="font-medium text-[#1C1917]">{b.packageName}</span>
                          </div>
                          <p className="mt-1 text-xs text-[#57534E] font-mono tabular-nums flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" aria-hidden="true" />
                              {b.date} ({b.timeSlot})
                            </span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3 h-3" aria-hidden="true" />
                              {b.jeeps} Jeep(s) · {b.language}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-[#44403C]">
                            Guest: {b.guestName} ({b.contact}) · {formatIdr(b.totalIdr)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveBooking(b.id)}
                          className="p-1.5 text-[#78716C] hover:text-[#9A3412] cursor-pointer"
                          aria-label={`Cancel reservation ${b.id}`}
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* PART B: VISITOR REVIEWS & MEMORIAL REFLECTIONS */}
        <div id="reviews" className="border-t border-[#D6CEBE] pt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D6CEBE] pb-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A3412] font-medium mb-2">
                Visitor Guestbook · {avgRating} / 5.0 Average ({reviews.length} entries)
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                Visitor Reviews &amp; Reflections
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 border border-[#D6CEBE] bg-[#FBF9F5] rounded-lg">
              {(['all', 'Jeep Lava Tour', 'Historical Research', 'Sunrise Visit'] as const).map(
                (tab) => {
                  const active = reviewFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setReviewFilter(tab)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#1C1917] text-[#FBF9F5]'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab === 'all' ? 'All Reflections' : tab}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Review Entries */}
            <div className="lg:col-span-7 space-y-4">
              {filteredReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="border border-[#D6CEBE] bg-[#FBF9F5] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                        {rev.author}
                      </h3>
                      <p className="text-xs text-[#78716C]">
                        {rev.origin} · {rev.visitType} · {rev.date}
                      </p>
                    </div>
                    <div
                      className="flex items-center gap-0.5 text-[#9A3412]"
                      aria-label={`${rev.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-[#9A3412]' : 'text-[#D6CEBE]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#292524]">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>

            {/* Leave a Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 border border-[#D6CEBE] bg-[#FBF9F5] p-6 space-y-4"
            >
              <div className="border-b border-[#EBE6DF] pb-3">
                <p className="text-[11px] uppercase tracking-widest text-[#9A3412] font-medium">
                  Sign the Memorial Log
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Share Your Visit Experience
                </h3>
              </div>

              <div>
                <label htmlFor="rev-name" className="block text-xs font-medium text-[#44403C] mb-1">
                  Full Name
                </label>
                <input
                  id="rev-name"
                  type="text"
                  placeholder="Your name"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm rounded-md focus:border-[#9A3412] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-origin" className="block text-xs font-medium text-[#44403C] mb-1">
                    City / Country
                  </label>
                  <input
                    id="rev-origin"
                    type="text"
                    placeholder="e.g. Yogyakarta"
                    value={authorOrigin}
                    onChange={(e) => setAuthorOrigin(e.target.value)}
                    className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm rounded-md focus:border-[#9A3412] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="rev-type" className="block text-xs font-medium text-[#44403C] mb-1">
                    Visit Type
                  </label>
                  <select
                    id="rev-type"
                    value={visitType}
                    onChange={(e) =>
                      setVisitType(e.target.value as VisitorReview['visitType'])
                    }
                    className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm rounded-md focus:border-[#9A3412] focus:outline-none"
                  >
                    <option value="Jeep Lava Tour">Jeep Lava Tour</option>
                    <option value="Historical Research">Historical Research</option>
                    <option value="Sunrise Visit">Sunrise Visit</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#44403C] mb-1">Rating</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? 'fill-[#9A3412] text-[#9A3412]' : 'text-[#D6CEBE]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="rev-comment" className="block text-xs font-medium text-[#44403C] mb-1">
                  Reflection or Review
                </label>
                <textarea
                  id="rev-comment"
                  rows={4}
                  placeholder="Share what stood out to you at Bunker Kaliadem..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full border border-[#D6CEBE] bg-white px-3 py-2 text-sm rounded-md focus:border-[#9A3412] focus:outline-none"
                />
              </div>

              {reviewNotice && (
                <p className="text-xs font-medium text-[#9A3412]" role="status">
                  {reviewNotice}
                </p>
              )}

              <button
                type="submit"
                className="w-full px-4 py-2.5 text-sm font-medium bg-[#1C1917] hover:bg-[#9A3412] text-[#FBF9F5] rounded-md transition-colors cursor-pointer"
              >
                Publish Visitor Review
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
