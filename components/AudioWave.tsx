import { MotiView } from "moti";
import { Dimensions, View } from "react-native";

const screenWidth = Dimensions.get("window").width;
const waveContainerWidth = screenWidth * 0.7;
interface Props {
  isPlaying: boolean;
}
export const AudioWave = (props: Props) => {
  if (!props.isPlaying) return null;

  // Each bar is 3px wide + 4px margin total (2px on each side) = 7px
  const barCount = Math.floor(waveContainerWidth / 7);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center", // Centers the wave within the 80%
        width: waveContainerWidth,
        height: 40, // Increased height for better visibility
      }}
    >
      {[...Array(barCount)].map((_, i) => (
        <MotiView
          key={i}
          from={{ height: 4 }}
          animate={{
            // Randomize height slightly for a more organic "voice" look
            height: Math.floor(Math.random() * 20) + 15,
          }}
          transition={{
            type: "timing",
            duration: 400,
            loop: true,
            delay: i * 30, // Much tighter delay for a smooth ripple
            repeatReverse: true,
          }}
          style={{
            width: 3,
            backgroundColor: "#4CAF50",
            marginHorizontal: 2,
            borderRadius: 10,
          }}
        />
      ))}
    </View>
  );
};
