-- Seed the GlowBoost Vitamin C Serum product data
INSERT INTO products (name, concentration, skin_type, key_ingredients, benefits, how_to_use, side_effects, price)
VALUES (
  'GlowBoost Vitamin C Serum',
  '10% Vitamin C',
  ARRAY['Oily', 'Combination'],
  ARRAY['Vitamin C', 'Hyaluronic Acid'],
  ARRAY['Brightening', 'Fades dark spots'],
  'Apply 2–3 drops in the morning before sunscreen',
  'Mild tingling for sensitive skin',
  '₹699'
)
ON CONFLICT DO NOTHING;
