"use client";

import React, { useEffect, useState, ReactNode } from 'react';
import { Text } from '@sitecore-jss/sitecore-jss-nextjs';
import { ComponentProps } from '@/lib/component-props';

interface UserProfileFields {
  [key: string]: any;
}

export type CommunityProfileTrackerProps = ComponentProps & {
  rendering?: {
    fields?: UserProfileFields;
  };
  fields?: UserProfileFields;
};

// Rich lookup mock engine matching the explicit Sitecore structure profiles
const PROFILE_ENHANCEMENTS: Record<string, {
  avatar: string;
  themeColor: string;
  title: string;
  gamesPlayed: string[];
  achievements: { name: string; icon: string; desc: string }[];
}> = {
  "ApexSurvivor_Island": {
    avatar: "🌋",
    themeColor: "#ff4444",
    title: "Apex Predator // Premium Member",
    gamesPlayed: ["Apex Legends", "Titanfall 2"],
    achievements: [
      { name: "Champion Squad", icon: "🏆", desc: "Won a match as the kill leader with a full squad surviving." },
      { name: "Hot Drop Master", icon: "🔥", desc: "Survived the first 5 minutes after landing in a High-Tier loot zone." },
      { name: "Heirloom Finder", icon: "💎", desc: "Unlocked a mythical cosmetic item from a supply crate." }
    ]
  },
  "BundleBuyer_99": {
    avatar: "🛍️",
    themeColor: "#66c0f4",
    title: "Standard User // Deal Hunter",
    gamesPlayed: ["Steam Summer Sale Sim", "Counter-Strike 2"],
    achievements: [
      { name: "Whale Status", icon: "🐋", desc: "Purchased over 5 structural bundle packs during a single event." },
      { name: "Hoarder", icon: "📦", desc: "Accumulated more than 200 items in your vault without installing them." },
      { name: "Discount Sniper", icon: "🎯", desc: "Acquired a legendary asset bundle at a 90% discount rate." }
    ]
  },
  "CyberRacer_X": {
    avatar: "🏎️",
    themeColor: "#f5a623",
    title: "Beta Tester // Grand Prix Driver",
    gamesPlayed: ["Forza Motorsport", "Cyberpunk 2077"],
    achievements: [
      { name: "Drift King", icon: "🔄", desc: "Maintained a continuous drift angle for over 12 seconds in active matching." },
      { name: "Perfect Shift", icon: "⚙️", desc: "Executed 50 consecutive flawless gear upshifts on the track." },
      { name: "Neon Velocity", icon: "⚡", desc: "Broke the 250MPH barrier inside city limits on a custom layout." }
    ]
  },
  "GalacticEmperor": {
    avatar: "👑",
    themeColor: "#b566f4",
    title: "Content Creator // Community Moderator",
    gamesPlayed: ["Star Wars: Squadrons", "Stellaris"],
    achievements: [
      { name: "Total Dominion", icon: "🌌", desc: "Conquered an entire star cluster system without losing a capital flagship." },
      { name: "Order Execute", icon: "⚔️", desc: "Issued a final executive veto order clearing the systemic lobby." },
      { name: "Superlaser Active", icon: "🔴", desc: "Constructed or initialized a class-4 world destroyer asset node." }
    ]
  },
  "PhotoRiderPro": {
    avatar: "📷",
    themeColor: "#4cc5a2",
    title: "Field Journalist // Senior Operator",
    gamesPlayed: ["Forza Horizon 5", "Flight Simulator"],
    achievements: [
      { name: "Golden Hour", icon: "🌅", desc: "Captured an award-winning layout screenshot during severe global weather rendering." },
      { name: "Shutter Speed", icon: "⏱️", desc: "Snapped 10 action frames of a moving target within a three-second window." },
      { name: "Macro Detail", icon: "🔍", desc: "Inspected and fully analyzed a high-fidelity rendering model up close." }
    ]
  },
  "ShadowKnight99": {
    avatar: "🥷",
    themeColor: "#7f8c8d",
    title: "Premium Member // Rogue operative",
    gamesPlayed: ["Elden Ring", "Dark Souls 3"],
    achievements: [
      { name: "Flawless Parry", icon: "🛡️", desc: "Deflected three consecutive boss strikes flawlessly without breaking guard." },
      { name: "Ghost Walk", icon: "💨", desc: "Cleared an entire dungeon perimeter without alerting a single perimeter guard." },
      { name: "Soul Collector", icon: "💀", desc: "Amassed over 1,000,000 active nodes without depositing them at a checkpoint." }
    ]
  },
  "100withRanger80": {
    avatar: "🏹",
    themeColor: "#a3cf06",
    title: "Guild Commander // Elite Tracker",
    gamesPlayed: ["Monster Hunter", "World of Warcraft"],
    achievements: [
      { name: "Beast Slayer", icon: "🐉", desc: "Tracked and successfully captured an Elder Dragon layout tier cleanly." },
      { name: "Sharp Shooter", icon: "🎯", desc: "Hit a moving aerial target from a structural distance of over 300 meters." },
      { name: "Survival Instinct", icon: "⛺", desc: "Crafted 50 rations using resources harvested entirely in hostile zones." }
    ]
  },
  "Tactical_Vanguard": {
    avatar: "🛡️",
    themeColor: "#1a7bff",
    title: "Competitive Player // frontline Defense",
    gamesPlayed: ["Call of Duty", "Valorant"],
    achievements: [
      { name: "Ace Team", icon: "♠️", desc: "Eliminated the entire enemy roster solo during an active defense cycle." },
      { name: "Defuse Master", icon: "💣", desc: "Successfully disabled a tactical node device with under one second remaining." },
      { name: "Iron Fortress", icon: "🧱", desc: "Absorbed over 5,000 points of incoming fire damage across a single instance." }
    ]
  }
};

export default function CommunityProfileTracker(props: CommunityProfileTrackerProps): ReactNode {
  const baseFields = props.rendering?.fields || props.fields;
  const fields = baseFields?.data?.item || baseFields?.data || baseFields;

  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [activeSessionUser, setActiveSessionUser] = useState<string | null>(null);
  
  // State for active hovering tooltip definitions
  const [hoveredBadge, setHoveredBadge] = useState<string | null>(null);

  const syncWithNavbarAuth = () => {
    if (typeof window !== 'undefined') {
      const isAuthenticated = localStorage.getItem('isUserAuthenticated') === 'true';
      const activeKey = localStorage.getItem('authenticatedProfileId');
      setActiveSessionUser(isAuthenticated && activeKey ? activeKey.trim() : null);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    syncWithNavbarAuth();
    
    const interval = setInterval(syncWithNavbarAuth, 1000);

    window.addEventListener('profileSessionChange', syncWithNavbarAuth);
    window.addEventListener('storage', syncWithNavbarAuth);
    window.addEventListener('navbarAuthUpdate', syncWithNavbarAuth);
    window.addEventListener('click', syncWithNavbarAuth);

    return () => {
      clearInterval(interval);
      window.removeEventListener('profileSessionChange', syncWithNavbarAuth);
      window.removeEventListener('storage', syncWithNavbarAuth);
      window.removeEventListener('navbarAuthUpdate', syncWithNavbarAuth);
      window.removeEventListener('click', syncWithNavbarAuth);
    };
  }, []);

  if (!isMounted) return null;

  if (!fields || Object.keys(fields).length === 0) {
    return (
      <div style={{ padding: '24px', border: '2px dashed #ff4d4d', borderRadius: '8px', background: '#1b2838', color: '#ff4d4d', maxWidth: '1000px', margin: '20px auto' }}>
        <h4 style={{ margin: '0 0 8px 0' }}>⚠️ [Community Profile Tracker]</h4>
        <p style={{ margin: 0, color: '#c5c5c5', fontSize: '14px' }}>No active profile data detected. Please assign a valid UserProfile datasource item in Pages.</p>
      </div>
    );
  }

  // Fallback calculations for defaults if username is not in profile matrix list
  const activeProfileData = activeSessionUser ? PROFILE_ENHANCEMENTS[activeSessionUser] : null;
  const displayThemeColor = activeProfileData?.themeColor || '#66c0f4';
  const displayAvatar = activeProfileData?.avatar || '🎮';
  const displayRoleTitle = activeProfileData?.title || 'Standard User // Field Operator';
  const gamesCollection = activeProfileData?.gamesPlayed || ["Unknown Arcade Node"];
  const badgesList = activeProfileData?.achievements || [
    { name: "Initiation Node", icon: "🏅", desc: "Welcome badge granted automatically upon joining." }
  ];

  return (
    <div style={{
      background: 'linear-gradient(180deg, #1f2d3d 0%, #121a24 100%)',
      border: `1px solid ${displayThemeColor}33`,
      borderRadius: '8px',
      padding: '24px',
      color: '#dcdedf',
      fontFamily: '"Motiva Sans", Arial, sans-serif',
      maxWidth: '1000px',
      margin: '20px auto',
      boxShadow: `0 8px 32px rgba(0, 0, 0, 0.5)`
    }}>
      
      {/* Header Status Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '16px', marginBottom: '24px' }}>
        <h2 style={{ margin: 0, fontSize: '16px', color: '#ffffff', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
          Identity Module Tracking Network
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ 
            width: '10px', 
            height: '10px', 
            borderRadius: '50%', 
            backgroundColor: activeSessionUser ? '#a3cf06' : '#ff4d4d', 
            display: 'inline-block', 
            boxShadow: activeSessionUser ? '0 0 10px #a3cf06' : '0 0 10px #ff4d4d' 
          }} />
          <span style={{ fontSize: '11px', color: activeSessionUser ? '#a3cf06' : '#ff4d4d', textTransform: 'uppercase', fontWeight: 'bold' }}>
            {activeSessionUser ? 'Profile Link Established' : 'Awaiting Authentication Terminal'}
          </span>
        </div>
      </div>

      {/* Main Grid Content */}
      {!activeSessionUser ? (
        <div style={{ background: 'rgba(255, 77, 77, 0.03)', border: '1px dashed rgba(255, 77, 77, 0.2)', borderRadius: '6px', padding: '50px 20px', textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>🔒</div>
          <h3 style={{ margin: '0 0 8px 0', color: '#ff4d4d', fontSize: '15px', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '1px' }}>
            Data Stream Encryption Active
          </h3>
          <p style={{ margin: 0, fontSize: '13px', color: '#8f98a0', maxWidth: '400px', margin0: '0 auto' }}>
            Please authenticate using the console navigation dropdown bar system above to render this specialized tracking node.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 1fr', gap: '24px' }}>
          
          {/* Left Area: Dynamic Interactive Profile Body */}
          <div>
            <div style={{ background: 'rgba(0, 0, 0, 0.4)', borderLeft: `4px solid ${displayThemeColor}`, borderRadius: '4px', padding: '24px', display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '24px' }}>
              <div style={{ width: '70px', height: '70px', background: '#16222f', border: `1px solid ${displayThemeColor}aa`, borderRadius: '4px', display: 'flex', alignItems: 'center', fontSize: '32px', justifyContent: 'center', boxShadow: 'inset 0 0 12px rgba(0,0,0,0.6)' }}>
                {displayAvatar}
              </div>
              <div>
                <div style={{ fontSize: '11px', color: displayThemeColor, textTransform: 'uppercase', marginBottom: '4px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
                  {displayRoleTitle}
                </div>
                <h1 style={{ margin: 0, fontSize: '28px', color: '#ffffff', fontWeight: 600, letterSpacing: '-0.5px' }}>
                  {activeSessionUser}
                </h1>
              </div>
            </div>

            {/* Achievements Section with Hover Definition Popups */}
            <div>
              <h3 style={{ margin: '0 0 14px 0', fontSize: '12px', textTransform: 'uppercase', color: '#8f98a0', letterSpacing: '1px' }}>
                Assigned Achievements Matrix ({badgesList.length})
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '14px' }}>
                {badgesList.map((badge, idx) => {
                  const uniqueBadgeId = `${badge.name}-${idx}`;
                  const isHovered = hoveredBadge === uniqueBadgeId;

                  return (
                    <div 
                      key={uniqueBadgeId} 
                      onMouseEnter={() => setHoveredBadge(uniqueBadgeId)}
                      onMouseLeave={() => setHoveredBadge(null)}
                      style={{ 
                        background: isHovered ? 'rgba(30, 48, 68, 0.9)' : 'rgba(24, 39, 56, 0.6)', 
                        border: isHovered ? `1px solid ${displayThemeColor}` : '1px solid rgba(102, 192, 244, 0.1)', 
                        borderRadius: '4px', 
                        padding: '20px 12px', 
                        textAlign: 'center',
                        position: 'relative',
                        cursor: 'help',
                        transition: 'all 0.15s ease-in-out',
                        transform: isHovered ? 'translateY(-2px)' : 'none'
                      }}
                    >
                      <div style={{ fontSize: '28px', marginBottom: '8px' }}>{badge.icon}</div>
                      <div style={{ fontSize: '12px', fontWeight: 'bold', color: isHovered ? '#ffffff' : '#e1e2e3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {badge.name}
                      </div>

                      {/* Interactive Popup Definition Box */}
                      {isHovered && (
                        <div style={{
                          position: 'absolute',
                          bottom: '105%',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          width: '210px',
                          background: '#171a21',
                          border: `1px solid ${displayThemeColor}`,
                          borderRadius: '4px',
                          padding: '12px',
                          textAlign: 'left',
                          boxShadow: '0 6px 20px rgba(0,0,0,0.8)',
                          zIndex: 99999,
                          pointerEvents: 'none'
                        }}>
                          <div style={{ color: displayThemeColor, fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px' }}>
                            Definition Unlocked
                          </div>
                          <div style={{ color: '#fff', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px' }}>
                            {badge.name}
                          </div>
                          <div style={{ color: '#acb2b8', fontSize: '11px', lineHeight: '1.4' }}>
                            {badge.desc}
                          </div>
                          {/* Small Pointer Triangle */}
                          <div style={{
                            position: 'absolute',
                            top: '100%',
                            left: '50%',
                            marginLeft: '-5px',
                            borderWidth: '5px',
                            borderStyle: 'solid',
                            borderColor: `${displayThemeColor} transparent transparent transparent`
                          }} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Area: Tracked Games Stack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'rgba(0, 0, 0, 0.2)', border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '6px', padding: '16px' }}>
              <h4 style={{ margin: '0 0 12px 0', fontSize: '11px', color: '#8f98a0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Operational Game Engines
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {gamesCollection.map((game, i) => (
                  <div key={i} style={{ background: '#141e28', padding: '10px 12px', borderRadius: '4px', borderLeft: `2px solid ${displayThemeColor}aa`, fontSize: '13px', color: '#ffffff', fontWeight: 500 }}>
                    🎮 {game}
                  </div>
                ))}
              </div>
            </div>
            
            <div style={{ background: 'rgba(0, 0, 0, 0.1)', padding: '12px', borderRadius: '4px', border: '1px dashed rgba(255,255,255,0.05)', fontSize: '11px', color: '#567086', textAlign: 'center' }}>
              Hover over achievement badges to view parameters and validation metadata rules.
            </div>
          </div>

        </div>
      )}
    </div>
  );
}