"use client";

import React, { useState } from 'react';
import BottomNav from '@/components/shared/BottomNav';
import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { LogOut, Mail, Phone, Compass, Globe, ChevronRight, AlertTriangle } from 'lucide-react';
import Loader from "@/components/ui/loader";

const SPIRITUAL_SEASON_LABELS: Record<string, string> = {
  uncertain_future: "Facing an Uncertain Future",
  pressure_stress: "Under Pressure & Stress",
  struggling_to_trust: "Struggling to Trust",
  waiting: "Waiting in Season",
  distant_from_god: "Feeling Distant from God",
  none: "None / Fresh Start",
};

const ProfilePage = () => {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const me = useQuery(api.users.me);
  const activeSubscription = useQuery(api.donations.getActiveSubscription);
  const cancelSub = useAction(api.donations.cancelSubscription);
  // const getPortalUrl = useAction(api.donations.getSubscriptionPortalUrl);
  
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isCancellingSubscription, setIsCancellingSubscription] = useState(false);
  // const [isManagingSubscription, setIsManagingSubscription] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      router.push("/");
    } catch (err) {
      console.error("Failed to sign out:", err);
      setIsSigningOut(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!activeSubscription?.subscriptionId) return;
    const confirmCancel = window.confirm("Are you sure you want to cancel your monthly support subscription?");
    if (!confirmCancel) return;

    setIsCancellingSubscription(true);
    try {
      await cancelSub({ subscriptionId: activeSubscription.subscriptionId });
      alert("Your subscription has been successfully cancelled.");
    } catch (err) {
      console.error("Failed to cancel subscription:", err);
      alert("Could not cancel your subscription. Please try again later.");
    } finally {
      setIsCancellingSubscription(false);
    }
  };

  /*
  const handleManageSubscription = async () => {
    if (!activeSubscription?.subscriptionId) return;
    setIsManagingSubscription(true);
    try {
      const url = await getPortalUrl({ subscriptionId: activeSubscription.subscriptionId });
      // Open the Lemon Squeezy portal in a new tab
      window.open(url, "_blank");
    } catch (err: any) {
      console.error("Failed to get portal URL:", err);
      alert("Could not load your subscription portal. Please try again later.");
    } finally {
      setIsManagingSubscription(false);
    }
  };
  */

  if (me === undefined) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-[#FDFDFD]">
        <Loader />
      </div>
    );
  }

  // Fallbacks
  const firstName = me?.firstName || "";
  const lastName = me?.lastName || "";
  const fullName = firstName || lastName ? `${firstName} ${lastName}`.trim() : "Lampstand Pilgrim";
  const email = me?.email || "No email linked";
  const phoneNumber = me?.phoneNumber || "Not provided";
  const region = me?.region || "Not specified";
  const spiritualSeason = me?.spiritualSeason ? (SPIRITUAL_SEASON_LABELS[me.spiritualSeason] || me.spiritualSeason) : "Not chosen";

  // Avatar placeholder using initials
  const avatarUrl = me?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=335E78&color=fff&size=128`;

  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen bg-[#FDFDFD] text-slate-800 pb-32 relative overflow-x-hidden font-sans">
      <header className="px-6 pt-12 pb-4">
        <h1 className="text-2xl font-bold text-[#2A5975]">Profile</h1>
        <p className="text-sm text-slate-500 font-medium mt-0.5">Manage your account & preferences</p>
      </header>

      {/* User Info Card */}
      <div className="px-6 mb-8">
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <img 
            src={avatarUrl} 
            alt={fullName} 
            className="w-16 h-16 rounded-full object-cover shadow-sm bg-slate-200 border-2 border-[#DCE3E8]"
          />
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-[#2A5975] truncate">{fullName}</h2>
            <p className="text-sm text-slate-500 truncate flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              {email}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Details Section */}
      <div className="px-6 mb-8">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Your Journey Details</h3>
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100">
          
          <div className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#E3F0F8] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-[#2A5975]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-400 font-semibold uppercase">Spiritual Season</p>
              <p className="text-sm font-bold text-[#2A5975] mt-0.5 truncate">{spiritualSeason}</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#E3F0F8] flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5 text-[#2A5975]" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Phone Number</p>
              <p className="text-sm font-medium text-slate-700 mt-0.5">{phoneNumber}</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#E3F0F8] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-[#2A5975]" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Region</p>
              <p className="text-sm font-medium text-slate-700 mt-0.5">{region}</p>
            </div>
          </div>

        </div>
      </div>

      {/* Active Support Section */}
      {activeSubscription && (
        <div className="px-6 mb-8">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Active Support</h3>
          <div className="bg-white border border-[#E3F0F8] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-bold text-[#2A5975]">Monthly Donation</p>
                <p className="text-xs text-slate-500 mt-0.5">Thank you for your ongoing support!</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-[#2A5975]">{activeSubscription.displayAmountLabel}</p>
              </div>
            </div>
            
            {activeSubscription.failureReason && (
              <div className="mb-4 bg-red-50 border border-red-100 rounded-xl p-3 flex gap-3 items-start">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 leading-snug">
                  <strong className="font-semibold block">Payment Failed</strong>
                  Your last payment attempt failed. Please update your payment method to keep your support active.
                </p>
              </div>
            )}

            <button
              onClick={handleCancelSubscription}
              disabled={isCancellingSubscription}
              className="w-full py-2.5 px-4 bg-red-50 text-red-600 hover:bg-red-100/70 active:scale-[0.99] border border-red-200/50 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 flex items-center justify-center cursor-pointer"
            >
              {isCancellingSubscription ? (
                <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                "Cancel Subscription"
              )}
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="px-6 mb-12">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Preferences</h3>
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100">
          <button className="w-full p-4 flex justify-between items-center text-left hover:bg-slate-50 transition-colors">
            <span className="text-sm font-medium text-slate-700">Account Settings</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
          <button className="w-full p-4 flex justify-between items-center text-left hover:bg-slate-50 transition-colors">
            <span className="text-sm font-medium text-slate-700">Notifications</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
          <button className="w-full p-4 flex justify-between items-center text-left hover:bg-slate-50 transition-colors">
            <span className="text-sm font-medium text-slate-700">Contact Support</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Sign Out Button */}
      <div className="px-6 mb-8">
        <button
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="w-full py-4 px-4 bg-red-50 text-red-600 hover:bg-red-100/70 active:scale-[0.99] border border-red-200/50 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          {isSigningOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>

      <BottomNav activeTab="profile" />
    </div>
  );
};

export default ProfilePage;