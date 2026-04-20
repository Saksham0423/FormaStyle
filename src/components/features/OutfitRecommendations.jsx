/**
 * OutfitRecommendations — Smart outfit recommendation engine component
 * 
 * WHY React.lazy: This component is loaded lazily because the outfit
 * engine contains significant logic. Code-splitting defers loading
 * until the user actually views the dashboard.
 * 
 * WHY useMemo: generateOutfitRecommendations is computationally expensive
 * (loops through wardrobe, scores items, creates combos). useMemo ensures
 * it only runs when wardrobe items or profile actually change.
 */
import { useState, useEffect, useContext } from 'react';
import { Shirt, Sparkles } from 'lucide-react';
import { WardrobeContext } from '../../context/WardrobeContext';
import { StyleContext } from '../../context/StyleContext';
import { generateAIOutfitRecommendations } from '../../utils/outfitEngine';
import OutfitCard from './OutfitCard';
import EmptyState from '../ui/EmptyState';
import Spinner from '../ui/Spinner';

export default function OutfitRecommendations() {
  const { items: wardrobeItems, loading: wardrobeLoading } = useContext(WardrobeContext);
  const { profile, loading: profileLoading, hasProfile } = useContext(StyleContext);

  const [recommendations, setRecommendations] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // WHY useEffect: The AI recommendation engine evaluates async using Gemini.
  useEffect(() => {
    let isMounted = true;

    const fetchRecommendations = async () => {
      if (!hasProfile || wardrobeItems.length === 0) {
        setRecommendations([]);
        return;
      }

      setIsGenerating(true);
      try {
        const aiOutfits = await generateAIOutfitRecommendations(wardrobeItems, profile);
        if (isMounted) setRecommendations(aiOutfits);
      } catch (err) {
        console.error("AI Outfit Engine generated an error:", err);
      } finally {
        if (isMounted) setIsGenerating(false);
      }
    };

    fetchRecommendations();

    return () => { isMounted = false; };
  }, [wardrobeItems, profile, hasProfile]);

  // Loading state
  if (wardrobeLoading || profileLoading || isGenerating) {
    return (
      <div className="py-12">
        <Spinner size="lg" label={isGenerating ? "Our AI is styling your look..." : "Loading wardrobe data..."} />
        <p className="text-center text-surface-400 text-sm mt-4 animate-pulse">
          {isGenerating ? "Consulting algorithm..." : "Analyzing your wardrobe..."}
        </p>
      </div>
    );
  }

  // No profile yet
  if (!hasProfile) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Complete your profile first"
        description="We need your body profile to generate personalized outfit recommendations. Head to onboarding to set it up."
      />
    );
  }

  // No wardrobe items
  if (wardrobeItems.length === 0) {
    return (
      <EmptyState
        icon={Shirt}
        title="Your wardrobe is empty"
        description="Add some clothing items to your digital wardrobe and we'll create outfit recommendations tailored to your body and style."
      />
    );
  }

  // No recommendations could be generated
  if (recommendations.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Add more variety"
        description="We need items from different categories (tops, bottoms, dresses) to create complete outfit combinations."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-surface-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent-400" />
          Your Style Recommendations
        </h2>
        <p className="text-sm text-surface-400 mt-1">
          {recommendations.length} outfit{recommendations.length !== 1 ? 's' : ''} curated
          for your {profile.bodyShape ? profile.bodyShape.replace('-', ' ') : ''} shape
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {recommendations.map((outfit) => (
          <OutfitCard key={outfit.id} outfit={outfit} />
        ))}
      </div>
    </div>
  );
}
