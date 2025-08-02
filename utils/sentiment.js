// utils/sentiment.js
import vader from 'vader-sentiment';

export function analyzeSentiment(text) {
  const intensity = vader.SentimentIntensityAnalyzer.polarity_scores(text);
  let mood = 'Neutral';
  if (intensity.compound > 0.3) mood = 'Positive';
  else if (intensity.compound < -0.3) mood = 'Negative';
  return {
    ...intensity,
    mood
  };
}
