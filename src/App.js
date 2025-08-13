import React, { useState, useEffect } from 'react';
import './App.css';
import HouseGrid from './components/HouseGrid';
import HouseDetails from './components/HouseDetails';
import { nobleHouses } from './data/nobleHouses';
import confetti from 'canvas-confetti';

function App() {
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [houseSlots, setHouseSlots] = useState(Array(25).fill(null));
  const [personalContributions, setPersonalContributions] = useState({});
  const [visitedVendors, setVisitedVendors] = useState({});
  const [easterEggTriggered, setEasterEggTriggered] = useState(false);

  // Start with all slots empty - user must manually assign houses
  // This allows them to set up the correct house assignments for the current week

  // Check for easter egg condition
  useEffect(() => {
    const checkEasterEgg = () => {
      const filledSlots = houseSlots.filter(slot => slot !== null);
      if (filledSlots.length === 25) {
        const allMaxTier = filledSlots.every(house => {
          const contribution = personalContributions[house.name] || 0;
          return contribution >= 14000;
        });
        
        if (allMaxTier && !easterEggTriggered) {
          triggerEasterEgg();
        }
      }
    };

    checkEasterEgg();
  }, [houseSlots, personalContributions, easterEggTriggered]);

  const triggerEasterEgg = () => {
    setEasterEggTriggered(true);
    
    // Confetti explosion
    confetti({
      particleCount: 200,
      spread: 180,
      origin: { y: 0.6 }
    });
    
    // Display GODLIKE message
    const godlikeDiv = document.createElement('div');
    godlikeDiv.className = 'godlike-message';
    godlikeDiv.textContent = 'GODLIKE';
    document.body.appendChild(godlikeDiv);
    
    // Remove message after animation
    setTimeout(() => {
      if (godlikeDiv.parentNode) {
        godlikeDiv.parentNode.removeChild(godlikeDiv);
      }
    }, 3000);
    
    // Play Unreal Tournament sound (using Web Audio API)
    playUnrealTournamentSound();
  };

  const playUnrealTournamentSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Unreal Tournament "Godlike" sound approximation
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.5);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('Audio playback not supported');
    }
  };

  const handleHouseSelect = (house, slotIndex) => {
    setSelectedHouse({ ...house, slotIndex });
  };

  const handleHouseSlotChange = (slotIndex, houseName) => {
    const newSlots = [...houseSlots];
    const house = nobleHouses.find(h => h.name === houseName);
    newSlots[slotIndex] = house || null;
    setHouseSlots(newSlots);
  };

  const handleQuestTypeChange = (slotIndex, questType) => {
    const newSlots = [...houseSlots];
    if (newSlots[slotIndex]) {
      newSlots[slotIndex] = { ...newSlots[slotIndex], questType };
      setHouseSlots(newSlots);
      
      // Update selected house if it's the same one
      if (selectedHouse && selectedHouse.slotIndex === slotIndex) {
        setSelectedHouse({ ...selectedHouse, questType });
      }
    }
  };

  const handleContributionChange = (houseName, points) => {
    setPersonalContributions(prev => ({
      ...prev,
      [houseName]: Math.max(0, points)
    }));
  };

  const handleVendorVisited = (houseName) => {
    setVisitedVendors(prev => ({
      ...prev,
      [houseName]: !prev[houseName]
    }));
  };

  const resetWeek = () => {
    // Reset to empty slots for new week
    setHouseSlots(Array(25).fill(null));
    setPersonalContributions({});
    setVisitedVendors({});
    setSelectedHouse(null);
    setEasterEggTriggered(false); // Reset easter egg for new week
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <div className="header-text">
            <h1>MOMENTUM LANDSRAAD</h1>
            <p>Track your progress across noble houses</p>
          </div>
          <button className="reset-button" onClick={resetWeek}>
            Reset Week
          </button>
        </div>
      </header>
      
      <main className="app-main">
        <HouseGrid 
          houseSlots={houseSlots}
          onHouseSelect={handleHouseSelect}
          onHouseSlotChange={handleHouseSlotChange}
          onQuestTypeChange={handleQuestTypeChange}
          personalContributions={personalContributions}
          visitedVendors={visitedVendors}
        />
        
        {selectedHouse && (
          <HouseDetails 
            house={selectedHouse}
            personalContribution={personalContributions[selectedHouse.name] || 0}
            onContributionChange={handleContributionChange}
            onVendorVisited={handleVendorVisited}
            isVendorVisited={visitedVendors[selectedHouse.name] || false}
            onQuestTypeChange={handleQuestTypeChange}
            houseSlots={houseSlots}
          />
        )}
      </main>
    </div>
  );
}

export default App;
