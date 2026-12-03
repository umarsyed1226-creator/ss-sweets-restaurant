import React, { useState } from 'react';
import { Star, MessageSquare, Check, User } from 'lucide-react';
import { Review } from '../types';
import { REVIEWS } from '../data';

interface ReviewsProps {
  reviews: Review[];
  onAddReview: (review: Review) => void;
}

export default function Reviews({ reviews, onAddReview }: ReviewsProps) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      alert('Please fill out all fields before submitting.');
      return;
    }

    const newReview: Review = {
      id: `rev-user-${Date.now()}`,
      name: name,
      rating: rating,
      comment: comment,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' })
    };

    onAddReview(newReview);
    setName('');
    setRating(5);
    setComment('');
    
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
    }, 3000);
  };

  // Metrics
  const averageRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <section id="reviews" className="py-24 bg-white text-ink border-t border-ink/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-black tracking-widest text-accent uppercase">Customer Testimonials</span>
          <h2 className="text-4xl sm:text-6xl font-black tracking-tighter mt-2 mb-4 uppercase text-ink">
            What Our Patrons Say
          </h2>
          <p className="text-ink/80 text-sm sm:text-base font-medium">
            Read transparent feedback from dessert lovers, families, and catering guests who celebrate life’s milestones with us. We are proud of our 4.9★ rating!
          </p>
          <div className="w-20 h-1 bg-accent mx-auto mt-6" />
        </div>

        {/* Breakdown Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-16">
          
          {/* Average Rating Card */}
          <div className="bg-warm-bg border border-ink/10 p-8 shadow-md rounded-2xl flex flex-col justify-center items-center text-center">
            <span className="text-5xl font-black text-accent font-mono">{averageRating}</span>
            <div className="flex text-accent my-3 gap-0.5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="w-5 h-5 fill-current" />
              ))}
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-ink">Overall Rating</p>
            <p className="text-[11px] text-ink/60 mt-2 font-medium">Based on {reviews.length} authenticated orders</p>
          </div>

          {/* List of active reviews */}
          <div className="lg:col-span-2 space-y-6 max-h-[400px] overflow-y-auto pr-2">
            {reviews.map((rev) => (
              <div 
                key={rev.id}
                className="bg-warm-bg border border-ink/10 p-5 shadow-sm rounded-2xl space-y-3 hover:shadow-md transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent/5 rounded-full border border-accent/10 flex items-center justify-center text-accent">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="text-sm font-black text-ink uppercase tracking-tight">{rev.name}</h4>
                      <p className="text-[10px] text-ink/50 font-bold">{rev.date}</p>
                    </div>
                  </div>
                  
                  {/* Rating Stars */}
                  <div className="flex text-accent gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star 
                        key={idx} 
                        className={`w-3.5 h-3.5 ${idx < Math.round(rev.rating) ? 'fill-current' : 'text-ink/20'}`} 
                      />
                    ))}
                  </div>
                </div>

                <p className="text-ink/80 text-xs sm:text-sm leading-relaxed text-left italic font-medium">
                  "{rev.comment}"
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Leave a Review Form */}
        <div className="bg-warm-bg border border-ink/10 p-6 sm:p-10 max-w-2xl mx-auto shadow-xl rounded-2xl">
          <div className="text-center mb-8">
            <MessageSquare className="w-8 h-8 text-accent mx-auto mb-2" />
            <h3 className="text-2xl font-black uppercase tracking-tight text-ink">Share Your Experience</h3>
            <p className="text-ink/60 text-xs mt-1 font-medium">Your feedback helps us cook better and maintain traditional culinary hygiene standard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-ink uppercase tracking-widest">Your Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Anand Sen"
                  className="w-full bg-white border border-ink/10 py-2.5 px-4 rounded-xl text-xs sm:text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                />
              </div>

              {/* Rating Star Selector */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-ink uppercase tracking-widest">Overall Rating *</label>
                <div className="flex items-center h-10 gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 rounded text-accent focus:outline-none hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star className={`w-6 h-6 ${star <= rating ? 'fill-current' : 'stroke-current fill-transparent'}`} />
                    </button>
                  ))}
                  <span className="text-xs text-ink/70 font-black font-mono ml-2">({rating}/5)</span>
                </div>
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-ink uppercase tracking-widest">Write Review *</label>
              <textarea
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How did the sweets taste? How fast did your delivery arrive?"
                className="w-full bg-white border border-ink/10 p-4 text-xs sm:text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent rounded-xl h-28 resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3.5 bg-accent hover:bg-accent/90 text-white font-black tracking-widest uppercase text-xs transition-all shadow-md shadow-accent/20 flex items-center justify-center gap-1.5 rounded-full cursor-pointer"
                id="submit-review-btn"
              >
                {isSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-white stroke-[3px]" />
                    <span>Review Submitted Successfully!</span>
                  </>
                ) : (
                  <span>Submit Live Review</span>
                )}
              </button>
            </div>
          </form>
        </div>

      </div>
    </section>
  );
}
