import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";

interface AttributesRadarChartProps {
  character: {
    attributes: {
      strength: number;
      dexterity: number;
      constitution: number;
      intelligence: number;
      wisdom: number;
      charisma: number;
    };
  };
}

const AttributesRadarChart = ({ character }: AttributesRadarChartProps) => {
  const data = [
    { attribute: "FOR", value: character.attributes.strength, fullMark: 20 },
    { attribute: "DES", value: character.attributes.dexterity, fullMark: 20 },
    { attribute: "CON", value: character.attributes.constitution, fullMark: 20 },
    { attribute: "INT", value: character.attributes.intelligence, fullMark: 20 },
    { attribute: "SAB", value: character.attributes.wisdom, fullMark: 20 },
    { attribute: "CAR", value: character.attributes.charisma, fullMark: 20 },
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data}>
        <PolarGrid stroke="hsl(var(--muted-foreground))" />
        <PolarAngleAxis 
          dataKey="attribute" 
          tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
        />
        <PolarRadiusAxis angle={90} domain={[0, 20]} tick={false} />
        <Radar
          name="Atributos"
          dataKey="value"
          stroke="hsl(var(--primary))"
          fill="hsl(var(--primary))"
          fillOpacity={0.6}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
};

export default AttributesRadarChart;

