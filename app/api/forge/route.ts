import { NextResponse } from 'next/server';

const SPACE_BACKGROUNDS = [
  "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=2048",
  "https://images.unsplash.com/photo-1537030353094-ad7305a50be0?q=80&w=2048",
  "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=2048"
];

export async function POST(req: Request) {
  try {
    const { points } = await req.json();
    const count = points.length;
    
    // Geometric Analysis
    const xCoords = points.map((p: any) => p.x);
    const yCoords = points.map((p: any) => p.y);
    const width = Math.max(...xCoords) - Math.min(...xCoords);
    const height = Math.max(...yCoords) - Math.min(...yCoords);
    const aspect = width / (height || 1); // Width-to-Height ratio

    let finalName = "";
    let finalLore = "";
    let isReal = false;

    // 🔭 THE ADVANCED RECOGNITION ENGINE
    if (count === 3 && aspect > 2.5) {
      finalName = "Real Discovery: Orion's Belt";
      finalLore = "The three kings of the winter sky, perfectly aligned in a cosmic row.";
      isReal = true;
    } 
    else if (count === 4 && aspect > 0.7 && aspect < 1.3) {
      finalName = "Real Discovery: The Southern Cross (Crux)";
      finalLore = "The smallest constellation, used by sailors for centuries to find the South.";
      isReal = true;
    }
    else if (count === 5 && aspect > 1.8) {
      finalName = "Real Discovery: Cassiopeia";
      finalLore = "The celestial 'W', representing the vain Queen of Ethiopia.";
      isReal = true;
    }
    else if (count === 6 && aspect < 0.8) {
      finalName = "Real Discovery: The Northern Cross";
      finalLore = "The backbone of Cygnus the Swan, flying down the Milky Way.";
      isReal = true;
    }
    else if (count === 7 && aspect > 1.4) {
      finalName = "Real Discovery: The Big Dipper";
      finalLore = "The seven stars of the Great Bear, pointing the way to the North Star.";
      isReal = true;
    }
    else if (count === 8 && aspect < 1.2) {
      finalName = "Real Discovery: The Little Dipper";
      finalLore = "The smaller ladle, home to Polaris, the constant North Star.";
      isReal = true;
    }
    else if (count === 9 && aspect > 1.5) {
      finalName = "Real Discovery: Leo the Lion";
      finalLore = "The majestic sickle-headed beast that dominates the spring sky.";
      isReal = true;
    }
    else if (count === 11 && aspect < 0.6) {
      finalName = "Real Discovery: Scorpius";
      finalLore = "The curved stinger of the scorpion, reaching deep into the southern horizon.";
      isReal = true;
    }
    else {
      // 🔮 MYTHICAL GENERATOR (For non-matching shapes)
      const prefixes = ["Nebula", "Vortex", "Aether", "Obsidian", "Crystal", "Solar"];
      const nouns = ["Phoenix", "Titan", "Wraith", "Serpent", "Scepter", "Monolith"];
      finalName = `Myth Forged: The ${prefixes[count % 6]} ${nouns[count % 6]}`;
      finalLore = `An ancient ${count}-star pattern that does not match any known record in the Star-Forge Atlas.`;
    }

    return NextResponse.json({
      name: finalName,
      lore: finalLore,
      isReal,
      imageUrl: SPACE_BACKGROUNDS[count % 3]
    });

  } catch (error) {
    return NextResponse.json({ name: "The Void Shard", lore: "Lost in space.", isReal: false, imageUrl: SPACE_BACKGROUNDS[0] });
  }
}