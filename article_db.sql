CREATE TABLE tags (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  type TEXT NOT NULL,
  parent_slug TEXT,
  is_active BOOLEAN NOT NULL DEFAULT 1
);

CREATE TABLE article_references (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  original_url TEXT NOT NULL UNIQUE,
  taxonomy_version INTEGER DEFAULT 1,
  processed_at DATETIME
);


CREATE TABLE article_tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  confidence REAL NOT NULL,
  weight REAL NOT NULL DEFAULT 1,
  UNIQUE(article_id, tag_id)
);

CREATE TABLE article_tag_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  value INTEGER NOT NULL CHECK (value IN (-1, 1)),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(article_id, tag_id)
);




-- ============================================================
-- CATEGORIES
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('general', 'General', 'category', NULL),
('technology', 'Technology', 'category', NULL),
('politics', 'Politics', 'category', NULL),
('economy', 'Economy', 'category', NULL),
('finance', 'Finance', 'category', NULL),
('science', 'Science', 'category', NULL),
('health', 'Health', 'category', NULL),
('environment', 'Environment', 'category', NULL),
('energy', 'Energy', 'category', NULL),
('mobility', 'Mobility', 'category', NULL),
('society', 'Society', 'category', NULL),
('education', 'Education', 'category', NULL),
('law', 'Law', 'category', NULL),
('international', 'International', 'category', NULL),
('security', 'Security', 'category', NULL),
('culture', 'Culture', 'category', NULL),
('media', 'Media', 'category', NULL),
('sports', 'Sports', 'category', NULL),
('lifestyle', 'Lifestyle', 'category', NULL),
('local', 'Local', 'category', NULL),
('work', 'Work', 'category', NULL),
('consumer', 'Consumer', 'category', NULL),
('real-estate', 'Real Estate', 'category', NULL),
('infrastructure', 'Infrastructure', 'category', NULL),
('food-agriculture', 'Food & Agriculture', 'category', NULL),
('religion-ethics', 'Religion & Ethics', 'category', NULL),
('crime', 'Crime', 'category', NULL),
('weather-disasters', 'Weather & Disasters', 'category', NULL),
('events', 'Events', 'category', NULL);


-- ============================================================
-- TECHNOLOGY
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('kuenstliche-intelligenz', 'Künstliche Intelligenz', 'topic', 'technology'),
('generative-ai', 'Generative AI', 'topic', 'technology'),
('large-language-models', 'Large Language Models', 'topic', 'technology'),
('machine-learning', 'Machine Learning', 'topic', 'technology'),
('cyber-security', 'Cyber Security', 'topic', 'technology'),
('softwareentwicklung', 'Softwareentwicklung', 'topic', 'technology'),
('startups', 'Startups', 'topic', 'technology'),
('big-tech', 'Big Tech', 'topic', 'technology'),
('social-media', 'Social Media', 'topic', 'technology'),
('daten-und-privacy', 'Daten & Privacy', 'topic', 'technology'),
('open-source', 'Open Source', 'topic', 'technology'),
('cloud-computing', 'Cloud Computing', 'topic', 'technology'),
('hardware', 'Hardware', 'topic', 'technology'),
('smartphones', 'Smartphones', 'topic', 'technology'),
('apps', 'Apps', 'topic', 'technology'),
('gaming', 'Gaming', 'topic', 'technology'),
('robotik', 'Robotik', 'topic', 'technology'),
('virtual-reality', 'Virtual Reality', 'topic', 'technology'),
('augmented-reality', 'Augmented Reality', 'topic', 'technology'),
('blockchain', 'Blockchain', 'topic', 'technology'),
('kryptotechnologie', 'Kryptotechnologie', 'topic', 'technology'),
('quantencomputing', 'Quantencomputing', 'topic', 'technology'),
('halbleiter', 'Halbleiter', 'topic', 'technology'),
('chips', 'Chips', 'topic', 'technology'),
('plattformen', 'Digitale Plattformen', 'topic', 'technology');


-- ============================================================
-- POLITICS
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('schweizer-politik', 'Schweizer Politik', 'topic', 'politics'),
('us-politik', 'US-Politik', 'topic', 'politics'),
('eu-politik', 'EU-Politik', 'topic', 'politics'),
('deutsche-politik', 'Deutsche Politik', 'topic', 'politics'),
('internationale-politik', 'Internationale Politik', 'topic', 'politics'),
('wahlen', 'Wahlen', 'topic', 'politics'),
('abstimmungen', 'Abstimmungen', 'topic', 'politics'),
('parteien', 'Parteien', 'topic', 'politics'),
('parlament', 'Parlament', 'topic', 'politics'),
('regierung', 'Regierung', 'topic', 'politics'),
('gesetzgebung', 'Gesetzgebung', 'topic', 'politics'),
('diplomatie', 'Diplomatie', 'topic', 'politics'),
('migration', 'Migration', 'topic', 'politics'),
('asylpolitik', 'Asylpolitik', 'topic', 'politics'),
('demokratie', 'Demokratie', 'topic', 'politics'),
('populismus', 'Populismus', 'topic', 'politics'),
('politische-konflikte', 'Politische Konflikte', 'topic', 'politics'),
('regierungsbildung', 'Regierungsbildung', 'topic', 'politics'),
('staatshaushalt', 'Staatshaushalt', 'topic', 'politics'),
('eu-regulierung', 'EU-Regulierung', 'topic', 'politics');


-- ============================================================
-- ECONOMY
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('boerse', 'Börse', 'topic', 'economy'),
('inflation', 'Inflation', 'topic', 'economy'),
('konjunktur', 'Konjunktur', 'topic', 'economy'),
('unternehmen', 'Unternehmen', 'topic', 'economy'),
('industrie', 'Industrie', 'topic', 'economy'),
('handel', 'Handel', 'topic', 'economy'),
('arbeitsmarkt', 'Arbeitsmarkt', 'topic', 'economy'),
('lieferketten', 'Lieferketten', 'topic', 'economy'),
('rohstoffe', 'Rohstoffe', 'topic', 'economy'),
('wirtschaftspolitik', 'Wirtschaftspolitik', 'topic', 'economy'),
('konsum', 'Konsum', 'topic', 'economy'),
('exporte', 'Exporte', 'topic', 'economy'),
('importe', 'Importe', 'topic', 'economy'),
('globalisierung', 'Globalisierung', 'topic', 'economy'),
('rezession', 'Rezession', 'topic', 'economy'),
('wachstum', 'Wachstum', 'topic', 'economy'),
('preise', 'Preise', 'topic', 'economy'),
('standortpolitik', 'Standortpolitik', 'topic', 'economy');


-- ============================================================
-- FINANCE
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('aktien', 'Aktien', 'topic', 'finance'),
('etfs', 'ETFs', 'topic', 'finance'),
('fonds', 'Fonds', 'topic', 'finance'),
('kryptowaehrungen', 'Kryptowährungen', 'topic', 'finance'),
('bitcoin', 'Bitcoin', 'topic', 'finance'),
('zinsen', 'Zinsen', 'topic', 'finance'),
('geldanlage', 'Geldanlage', 'topic', 'finance'),
('private-finanzen', 'Private Finanzen', 'topic', 'finance'),
('pension-und-vorsorge', 'Pension & Vorsorge', 'topic', 'finance'),
('saeule-3a', 'Säule 3a', 'topic', 'finance'),
('hypotheken', 'Hypotheken', 'topic', 'finance'),
('kredite', 'Kredite', 'topic', 'finance'),
('waehrungen', 'Währungen', 'topic', 'finance'),
('gold', 'Gold', 'topic', 'finance'),
('dividenden', 'Dividenden', 'topic', 'finance'),
('finanzmaerkte', 'Finanzmärkte', 'topic', 'finance'),
('banken', 'Banken', 'topic', 'finance'),
('versicherungen', 'Versicherungen', 'topic', 'finance');


-- ============================================================
-- SCIENCE
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('raumfahrt', 'Raumfahrt', 'topic', 'science'),
('astronomie', 'Astronomie', 'topic', 'science'),
('physik', 'Physik', 'topic', 'science'),
('biologie', 'Biologie', 'topic', 'science'),
('chemie', 'Chemie', 'topic', 'science'),
('mathematik', 'Mathematik', 'topic', 'science'),
('medizinische-forschung', 'Medizinische Forschung', 'topic', 'science'),
('neurowissenschaften', 'Neurowissenschaften', 'topic', 'science'),
('psychologie', 'Psychologie', 'topic', 'science'),
('archaeologie', 'Archäologie', 'topic', 'science'),
('klimaforschung', 'Klimaforschung', 'topic', 'science'),
('forschungspolitik', 'Forschungspolitik', 'topic', 'science'),
('innovation', 'Innovation', 'topic', 'science'),
('studien', 'Studien', 'topic', 'science'),
('universitaetsforschung', 'Universitätsforschung', 'topic', 'science');


-- ============================================================
-- HEALTH
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('medizin', 'Medizin', 'topic', 'health'),
('gesundheitspolitik', 'Gesundheitspolitik', 'topic', 'health'),
('krankenkassen', 'Krankenkassen', 'topic', 'health'),
('psychische-gesundheit', 'Psychische Gesundheit', 'topic', 'health'),
('ernaehrung', 'Ernährung', 'topic', 'health'),
('fitness', 'Fitness', 'topic', 'health'),
('schlaf', 'Schlaf', 'topic', 'health'),
('public-health', 'Public Health', 'topic', 'health'),
('pandemien', 'Pandemien', 'topic', 'health'),
('medikamente', 'Medikamente', 'topic', 'health'),
('spitaeler', 'Spitäler', 'topic', 'health'),
('pflege', 'Pflege', 'topic', 'health'),
('praevention', 'Prävention', 'topic', 'health'),
('sucht', 'Sucht', 'topic', 'health'),
('impfungen', 'Impfungen', 'topic', 'health'),
('aerzte', 'Ärzte', 'topic', 'health'),
('gesundheitskosten', 'Gesundheitskosten', 'topic', 'health');


-- ============================================================
-- ENVIRONMENT
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('klimawandel', 'Klimawandel', 'topic', 'environment'),
('biodiversitaet', 'Biodiversität', 'topic', 'environment'),
('naturschutz', 'Naturschutz', 'topic', 'environment'),
('nachhaltigkeit', 'Nachhaltigkeit', 'topic', 'environment'),
('umweltpolitik', 'Umweltpolitik', 'topic', 'environment'),
('recycling', 'Recycling', 'topic', 'environment'),
('wasser', 'Wasser', 'topic', 'environment'),
('luftverschmutzung', 'Luftverschmutzung', 'topic', 'environment'),
('wald', 'Wald', 'topic', 'environment'),
('tierschutz', 'Tierschutz', 'topic', 'environment'),
('co2-emissionen', 'CO2-Emissionen', 'topic', 'environment'),
('plastik', 'Plastik', 'topic', 'environment'),
('meeresschutz', 'Meeresschutz', 'topic', 'environment'),
('artenschutz', 'Artenschutz', 'topic', 'environment'),
('oekosysteme', 'Ökosysteme', 'topic', 'environment');


-- ============================================================
-- ENERGY
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('erneuerbare-energien', 'Erneuerbare Energien', 'topic', 'energy'),
('solarenergie', 'Solarenergie', 'topic', 'energy'),
('windenergie', 'Windenergie', 'topic', 'energy'),
('wasserkraft', 'Wasserkraft', 'topic', 'energy'),
('atomenergie', 'Atomenergie', 'topic', 'energy'),
('strompreise', 'Strompreise', 'topic', 'energy'),
('energiepolitik', 'Energiepolitik', 'topic', 'energy'),
('gas', 'Gas', 'topic', 'energy'),
('oel', 'Öl', 'topic', 'energy'),
('energieversorgung', 'Energieversorgung', 'topic', 'energy'),
('batterien', 'Batterien', 'topic', 'energy'),
('netzausbau', 'Netzausbau', 'topic', 'energy'),
('energiekrise', 'Energiekrise', 'topic', 'energy'),
('waermepumpen', 'Wärmepumpen', 'topic', 'energy'),
('stromnetz', 'Stromnetz', 'topic', 'energy');


-- ============================================================
-- MOBILITY
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('oeffentlicher-verkehr', 'Öffentlicher Verkehr', 'topic', 'mobility'),
('bahn', 'Bahn', 'topic', 'mobility'),
('auto', 'Auto', 'topic', 'mobility'),
('elektroautos', 'Elektroautos', 'topic', 'mobility'),
('fahrrad', 'Fahrrad', 'topic', 'mobility'),
('luftfahrt', 'Luftfahrt', 'topic', 'mobility'),
('schifffahrt', 'Schifffahrt', 'topic', 'mobility'),
('verkehrspolitik', 'Verkehrspolitik', 'topic', 'mobility'),
('stau', 'Stau', 'topic', 'mobility'),
('autonomes-fahren', 'Autonomes Fahren', 'topic', 'mobility'),
('logistik', 'Logistik', 'topic', 'mobility'),
('mikromobilitaet', 'Mikromobilität', 'topic', 'mobility'),
('tempolimit', 'Tempolimit', 'topic', 'mobility'),
('flugverkehr', 'Flugverkehr', 'topic', 'mobility'),
('pendeln', 'Pendeln', 'topic', 'mobility');


-- ============================================================
-- SOCIETY
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('familie', 'Familie', 'topic', 'society'),
('gender', 'Gender', 'topic', 'society'),
('soziale-ungleichheit', 'Soziale Ungleichheit', 'topic', 'society'),
('armut', 'Armut', 'topic', 'society'),
('wohnen', 'Wohnen', 'topic', 'society'),
('demografie', 'Demografie', 'topic', 'society'),
('generationen', 'Generationen', 'topic', 'society'),
('integration', 'Integration', 'topic', 'society'),
('gesellschaftlicher-wandel', 'Gesellschaftlicher Wandel', 'topic', 'society'),
('freiwilligenarbeit', 'Freiwilligenarbeit', 'topic', 'society'),
('ethik', 'Ethik', 'topic', 'society'),
('identitaet', 'Identität', 'topic', 'society'),
('soziale-medien-gesellschaft', 'Soziale Medien & Gesellschaft', 'topic', 'society'),
('jugend', 'Jugend', 'topic', 'society'),
('alter', 'Alter', 'topic', 'society'),
('inklusion', 'Inklusion', 'topic', 'society');


-- ============================================================
-- EDUCATION
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('schule', 'Schule', 'topic', 'education'),
('universitaet', 'Universität', 'topic', 'education'),
('berufsbildung', 'Berufsbildung', 'topic', 'education'),
('weiterbildung', 'Weiterbildung', 'topic', 'education'),
('bildungspolitik', 'Bildungspolitik', 'topic', 'education'),
('pruefungen', 'Prüfungen', 'topic', 'education'),
('lehrpersonen', 'Lehrpersonen', 'topic', 'education'),
('studium', 'Studium', 'topic', 'education'),
('forschung-und-lehre', 'Forschung & Lehre', 'topic', 'education'),
('digitale-bildung', 'Digitale Bildung', 'topic', 'education'),
('lehrmittel', 'Lehrmittel', 'topic', 'education'),
('hochschulen', 'Hochschulen', 'topic', 'education'),
('kita', 'Kita', 'topic', 'education'),
('lernmethoden', 'Lernmethoden', 'topic', 'education');


-- ============================================================
-- LAW
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('gerichtsverfahren', 'Gerichtsverfahren', 'topic', 'law'),
('strafrecht', 'Strafrecht', 'topic', 'law'),
('zivilrecht', 'Zivilrecht', 'topic', 'law'),
('datenschutzrecht', 'Datenschutzrecht', 'topic', 'law'),
('urheberrecht', 'Urheberrecht', 'topic', 'law'),
('arbeitsrecht', 'Arbeitsrecht', 'topic', 'law'),
('mietrecht', 'Mietrecht', 'topic', 'law'),
('steuerrecht', 'Steuerrecht', 'topic', 'law'),
('verfassungsrecht', 'Verfassungsrecht', 'topic', 'law'),
('regulierung', 'Regulierung', 'topic', 'law'),
('polizei', 'Polizei', 'topic', 'law'),
('justiz', 'Justiz', 'topic', 'law'),
('menschenrechte', 'Menschenrechte', 'topic', 'law'),
('vertragsrecht', 'Vertragsrecht', 'topic', 'law'),
('haftung', 'Haftung', 'topic', 'law'),
('sanktionen', 'Sanktionen', 'topic', 'law');


-- ============================================================
-- INTERNATIONAL
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('europa', 'Europa', 'topic', 'international'),
('usa', 'USA', 'topic', 'international'),
('china', 'China', 'topic', 'international'),
('russland', 'Russland', 'topic', 'international'),
('naher-osten', 'Naher Osten', 'topic', 'international'),
('afrika', 'Afrika', 'topic', 'international'),
('asien', 'Asien', 'topic', 'international'),
('lateinamerika', 'Lateinamerika', 'topic', 'international'),
('ukraine', 'Ukraine', 'topic', 'international'),
('nato', 'NATO', 'topic', 'international'),
('uno', 'UNO', 'topic', 'international'),
('geopolitik', 'Geopolitik', 'topic', 'international'),
('entwicklungshilfe', 'Entwicklungshilfe', 'topic', 'international'),
('internationale-konflikte', 'Internationale Konflikte', 'topic', 'international'),
('aussenpolitik', 'Aussenpolitik', 'topic', 'international'),
('sanktionen-international', 'Internationale Sanktionen', 'topic', 'international');


-- ============================================================
-- SECURITY
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('krieg', 'Krieg', 'topic', 'security'),
('terrorismus', 'Terrorismus', 'topic', 'security'),
('cyberangriffe', 'Cyberangriffe', 'topic', 'security'),
('militaer', 'Militär', 'topic', 'security'),
('geheimdienste', 'Geheimdienste', 'topic', 'security'),
('innere-sicherheit', 'Innere Sicherheit', 'topic', 'security'),
('katastrophenschutz', 'Katastrophenschutz', 'topic', 'security'),
('waffen', 'Waffen', 'topic', 'security'),
('spionage', 'Spionage', 'topic', 'security'),
('grenzschutz', 'Grenzschutz', 'topic', 'security'),
('sicherheitspolitik', 'Sicherheitspolitik', 'topic', 'security'),
('verteidigung', 'Verteidigung', 'topic', 'security'),
('desinformation-security', 'Desinformation & Sicherheit', 'topic', 'security'),
('zivilschutz', 'Zivilschutz', 'topic', 'security');


-- ============================================================
-- CULTURE
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('film', 'Film', 'topic', 'culture'),
('serien', 'Serien', 'topic', 'culture'),
('musik', 'Musik', 'topic', 'culture'),
('literatur', 'Literatur', 'topic', 'culture'),
('kunst', 'Kunst', 'topic', 'culture'),
('theater', 'Theater', 'topic', 'culture'),
('museum', 'Museum', 'topic', 'culture'),
('popkultur', 'Popkultur', 'topic', 'culture'),
('architektur', 'Architektur', 'topic', 'culture'),
('fotografie', 'Fotografie', 'topic', 'culture'),
('design', 'Design', 'topic', 'culture'),
('festivals', 'Festivals', 'topic', 'culture'),
('kulturpolitik', 'Kulturpolitik', 'topic', 'culture'),
('streaming', 'Streaming', 'topic', 'culture'),
('kunstmarkt', 'Kunstmarkt', 'topic', 'culture'),
('comedy', 'Comedy', 'topic', 'culture');


-- ============================================================
-- MEDIA
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('journalismus', 'Journalismus', 'topic', 'media'),
('pressefreiheit', 'Pressefreiheit', 'topic', 'media'),
('desinformation', 'Desinformation', 'topic', 'media'),
('medienpolitik', 'Medienpolitik', 'topic', 'media'),
('fernsehen', 'Fernsehen', 'topic', 'media'),
('radio', 'Radio', 'topic', 'media'),
('podcasts', 'Podcasts', 'topic', 'media'),
('social-media-plattformen', 'Social-Media-Plattformen', 'topic', 'media'),
('influencer', 'Influencer', 'topic', 'media'),
('werbung', 'Werbung', 'topic', 'media'),
('medienkritik', 'Medienkritik', 'topic', 'media'),
('verlage', 'Verlage', 'topic', 'media'),
('paywalls', 'Paywalls', 'topic', 'media'),
('nachrichtenagenturen', 'Nachrichtenagenturen', 'topic', 'media');


-- ============================================================
-- SPORTS
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('fussball', 'Fussball', 'topic', 'sports'),
('eishockey', 'Eishockey', 'topic', 'sports'),
('tennis', 'Tennis', 'topic', 'sports'),
('formel-1', 'Formel 1', 'topic', 'sports'),
('radsport', 'Radsport', 'topic', 'sports'),
('ski', 'Ski', 'topic', 'sports'),
('leichtathletik', 'Leichtathletik', 'topic', 'sports'),
('olympia', 'Olympia', 'topic', 'sports'),
('basketball', 'Basketball', 'topic', 'sports'),
('handball', 'Handball', 'topic', 'sports'),
('motorsport', 'Motorsport', 'topic', 'sports'),
('transfers', 'Transfers', 'topic', 'sports'),
('sportpolitik', 'Sportpolitik', 'topic', 'sports'),
('doping', 'Doping', 'topic', 'sports'),
('schwingen', 'Schwingen', 'topic', 'sports'),
('laufen', 'Laufen', 'topic', 'sports'),
('fitnesssport', 'Fitnesssport', 'topic', 'sports');


-- ============================================================
-- LIFESTYLE
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('reisen', 'Reisen', 'topic', 'lifestyle'),
('essen-und-trinken', 'Essen & Trinken', 'topic', 'lifestyle'),
('mode', 'Mode', 'topic', 'lifestyle'),
('wohnen-und-einrichten', 'Wohnen & Einrichten', 'topic', 'lifestyle'),
('beziehungen', 'Beziehungen', 'topic', 'lifestyle'),
('freizeit', 'Freizeit', 'topic', 'lifestyle'),
('haustiere', 'Haustiere', 'topic', 'lifestyle'),
('garten', 'Garten', 'topic', 'lifestyle'),
('diy', 'DIY', 'topic', 'lifestyle'),
('minimalismus', 'Minimalismus', 'topic', 'lifestyle'),
('produktivitaet', 'Produktivität', 'topic', 'lifestyle'),
('achtsamkeit', 'Achtsamkeit', 'topic', 'lifestyle'),
('konsumtrends', 'Konsumtrends', 'topic', 'lifestyle'),
('hobbys', 'Hobbys', 'topic', 'lifestyle'),
('outdoor', 'Outdoor', 'topic', 'lifestyle'),
('wellbeing', 'Wellbeing', 'topic', 'lifestyle');


-- ============================================================
-- LOCAL
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('schweiz', 'Schweiz', 'topic', 'local'),
('zuerich', 'Zürich', 'topic', 'local'),
('bern', 'Bern', 'topic', 'local'),
('basel', 'Basel', 'topic', 'local'),
('luzern', 'Luzern', 'topic', 'local'),
('st-gallen', 'St. Gallen', 'topic', 'local'),
('aargau', 'Aargau', 'topic', 'local'),
('schwyz', 'Schwyz', 'topic', 'local'),
('zug', 'Zug', 'topic', 'local'),
('graubuenden', 'Graubünden', 'topic', 'local'),
('tessin', 'Tessin', 'topic', 'local'),
('romandie', 'Romandie', 'topic', 'local'),
('wallis', 'Wallis', 'topic', 'local'),
('thurgau', 'Thurgau', 'topic', 'local'),
('solothurn', 'Solothurn', 'topic', 'local'),
('gemeindepolitik', 'Gemeindepolitik', 'topic', 'local'),
('lokaler-verkehr', 'Lokaler Verkehr', 'topic', 'local'),
('lokale-wirtschaft', 'Lokale Wirtschaft', 'topic', 'local');


-- ============================================================
-- WORK
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('remote-work', 'Remote Work', 'topic', 'work'),
('loehne', 'Löhne', 'topic', 'work'),
('karriere', 'Karriere', 'topic', 'work'),
('fuehrung', 'Führung', 'topic', 'work'),
('arbeitszeit', 'Arbeitszeit', 'topic', 'work'),
('kuendigungen', 'Kündigungen', 'topic', 'work'),
('fachkraeftemangel', 'Fachkräftemangel', 'topic', 'work'),
('gewerkschaften', 'Gewerkschaften', 'topic', 'work'),
('arbeitsbedingungen', 'Arbeitsbedingungen', 'topic', 'work'),
('unternehmenskultur', 'Unternehmenskultur', 'topic', 'work'),
('new-work', 'New Work', 'topic', 'work'),
('burnout', 'Burnout', 'topic', 'work'),
('bewerbung', 'Bewerbung', 'topic', 'work'),
('jobsuche', 'Jobsuche', 'topic', 'work'),
('selbststaendigkeit', 'Selbstständigkeit', 'topic', 'work');


-- ============================================================
-- CONSUMER
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('produktrueckrufe', 'Produktrückrufe', 'topic', 'consumer'),
('tests-und-vergleiche', 'Tests & Vergleiche', 'topic', 'consumer'),
('online-shopping', 'Online-Shopping', 'topic', 'consumer'),
('lebensmittel', 'Lebensmittel', 'topic', 'consumer'),
('konsumentenschutz', 'Konsumentenschutz', 'topic', 'consumer'),
('telecom', 'Telecom', 'topic', 'consumer'),
('energiepreise', 'Energiepreise', 'topic', 'consumer'),
('mieten', 'Mieten', 'topic', 'consumer'),
('betrug-und-scams', 'Betrug & Scams', 'topic', 'consumer'),
('abos', 'Abos', 'topic', 'consumer'),
('garantie', 'Garantie', 'topic', 'consumer'),
('preise-vergleichen', 'Preise vergleichen', 'topic', 'consumer'),
('verbraucherrechte', 'Verbraucherrechte', 'topic', 'consumer');


-- ============================================================
-- REAL ESTATE
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('wohnungsmarkt', 'Wohnungsmarkt', 'topic', 'real-estate'),
('mietpreise', 'Mietpreise', 'topic', 'real-estate'),
('immobilienpreise', 'Immobilienpreise', 'topic', 'real-estate'),
('bauen', 'Bauen', 'topic', 'real-estate'),
('raumplanung', 'Raumplanung', 'topic', 'real-estate'),
('verdichtung', 'Verdichtung', 'topic', 'real-estate'),
('gewerbeimmobilien', 'Gewerbeimmobilien', 'topic', 'real-estate'),
('sanierung', 'Sanierung', 'topic', 'real-estate'),
('eigentum', 'Eigentum', 'topic', 'real-estate'),
('wohnpolitik', 'Wohnpolitik', 'topic', 'real-estate'),
('baubewilligungen', 'Baubewilligungen', 'topic', 'real-estate'),
('neubau', 'Neubau', 'topic', 'real-estate'),
('renovation', 'Renovation', 'topic', 'real-estate');


-- ============================================================
-- INFRASTRUCTURE
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('strassenbau', 'Strassenbau', 'topic', 'infrastructure'),
('bahnausbau', 'Bahnausbau', 'topic', 'infrastructure'),
('flughafen', 'Flughafen', 'topic', 'infrastructure'),
('tunnel', 'Tunnel', 'topic', 'infrastructure'),
('bruecken', 'Brücken', 'topic', 'infrastructure'),
('energieinfrastruktur', 'Energieinfrastruktur', 'topic', 'infrastructure'),
('digitale-infrastruktur', 'Digitale Infrastruktur', 'topic', 'infrastructure'),
('glasfaser', 'Glasfaser', 'topic', 'infrastructure'),
('5g', '5G', 'topic', 'infrastructure'),
('stadtplanung', 'Stadtplanung', 'topic', 'infrastructure'),
('wasserversorgung', 'Wasserversorgung', 'topic', 'infrastructure'),
('abwasser', 'Abwasser', 'topic', 'infrastructure'),
('grossprojekte', 'Grossprojekte', 'topic', 'infrastructure');


-- ============================================================
-- FOOD & AGRICULTURE
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('agrarwirtschaft', 'Agrarwirtschaft', 'topic', 'food-agriculture'),
('lebensmittelpreise', 'Lebensmittelpreise', 'topic', 'food-agriculture'),
('bio', 'Bio', 'topic', 'food-agriculture'),
('fleischkonsum', 'Fleischkonsum', 'topic', 'food-agriculture'),
('vegetarismus', 'Vegetarismus', 'topic', 'food-agriculture'),
('veganismus', 'Veganismus', 'topic', 'food-agriculture'),
('agrarpolitik', 'Agrarpolitik', 'topic', 'food-agriculture'),
('lebensmittelsicherheit', 'Lebensmittelsicherheit', 'topic', 'food-agriculture'),
('gastronomie', 'Gastronomie', 'topic', 'food-agriculture'),
('restaurants', 'Restaurants', 'topic', 'food-agriculture'),
('ernaehrungstrends', 'Ernährungstrends', 'topic', 'food-agriculture'),
('tierhaltung', 'Tierhaltung', 'topic', 'food-agriculture'),
('weinanbau', 'Weinanbau', 'topic', 'food-agriculture'),
('lebensmittelproduktion', 'Lebensmittelproduktion', 'topic', 'food-agriculture');


-- ============================================================
-- RELIGION & ETHICS
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('kirche', 'Kirche', 'topic', 'religion-ethics'),
('religion', 'Religion', 'topic', 'religion-ethics'),
('sterbehilfe', 'Sterbehilfe', 'topic', 'religion-ethics'),
('ki-ethik', 'KI-Ethik', 'topic', 'religion-ethics'),
('medizinethik', 'Medizinethik', 'topic', 'religion-ethics'),
('gesellschaftswerte', 'Gesellschaftswerte', 'topic', 'religion-ethics'),
('philosophische-debatten', 'Philosophische Debatten', 'topic', 'religion-ethics'),
('glaubensgemeinschaften', 'Glaubensgemeinschaften', 'topic', 'religion-ethics'),
('seelsorge', 'Seelsorge', 'topic', 'religion-ethics'),
('ethische-fragen', 'Ethische Fragen', 'topic', 'religion-ethics');


-- ============================================================
-- CRIME
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('kriminalitaet', 'Kriminalität', 'topic', 'crime'),
('betrug', 'Betrug', 'topic', 'crime'),
('cybercrime', 'Cybercrime', 'topic', 'crime'),
('korruption', 'Korruption', 'topic', 'crime'),
('geldwaescherei', 'Geldwäscherei', 'topic', 'crime'),
('gewalt', 'Gewalt', 'topic', 'crime'),
('diebstahl', 'Diebstahl', 'topic', 'crime'),
('organisierte-kriminalitaet', 'Organisierte Kriminalität', 'topic', 'crime'),
('ermittlungen', 'Ermittlungen', 'topic', 'crime'),
('prozesse', 'Prozesse', 'topic', 'crime'),
('drogenhandel', 'Drogenhandel', 'topic', 'crime'),
('wirtschaftskriminalitaet', 'Wirtschaftskriminalität', 'topic', 'crime'),
('sexualdelikte', 'Sexualdelikte', 'topic', 'crime');


-- ============================================================
-- WEATHER & DISASTERS
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('unwetter', 'Unwetter', 'topic', 'weather-disasters'),
('hochwasser', 'Hochwasser', 'topic', 'weather-disasters'),
('hitzewelle', 'Hitzewelle', 'topic', 'weather-disasters'),
('lawinen', 'Lawinen', 'topic', 'weather-disasters'),
('erdbeben', 'Erdbeben', 'topic', 'weather-disasters'),
('braende', 'Brände', 'topic', 'weather-disasters'),
('duerren', 'Dürren', 'topic', 'weather-disasters'),
('stuerme', 'Stürme', 'topic', 'weather-disasters'),
('katastrophenhilfe', 'Katastrophenhilfe', 'topic', 'weather-disasters'),
('wetterwarnungen', 'Wetterwarnungen', 'topic', 'weather-disasters'),
('extremwetter', 'Extremwetter', 'topic', 'weather-disasters'),
('naturkatastrophen', 'Naturkatastrophen', 'topic', 'weather-disasters'),
('klimarisiken', 'Klimarisiken', 'topic', 'weather-disasters');


-- ============================================================
-- EVENTS
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('konferenz', 'Konferenz', 'topic', 'events'),
('messe', 'Messe', 'topic', 'events'),
('festival', 'Festival', 'topic', 'events'),
('sportevent', 'Sportevent', 'topic', 'events'),
('protest', 'Protest', 'topic', 'events'),
('streik', 'Streik', 'topic', 'events'),
('demonstration', 'Demonstration', 'topic', 'events'),
('produkteinfuehrung', 'Produkteinführung', 'topic', 'events'),
('firmenuebernahme', 'Firmenübernahme', 'topic', 'events'),
('ruecktritt', 'Rücktritt', 'topic', 'events'),
('skandal', 'Skandal', 'topic', 'events'),
('preisverleihung', 'Preisverleihung', 'topic', 'events'),
('gipfeltreffen', 'Gipfeltreffen', 'topic', 'events'),
('medienkonferenz', 'Medienkonferenz', 'topic', 'events');


-- ============================================================
-- GLOBAL EVENT TYPES
-- Diese kannst du optional in Step 2 zusätzlich laden.
-- Beispiel:
-- WHERE type = 'event_type'
-- ============================================================

INSERT OR IGNORE INTO tags (slug, display_name, type, parent_slug) VALUES
('event-announcement', 'Ankündigung', 'event_type', NULL),
('event-election', 'Wahl', 'event_type', NULL),
('event-vote', 'Abstimmung', 'event_type', NULL),
('event-regulation', 'Regulierung', 'event_type', NULL),
('event-court-ruling', 'Gerichtsurteil', 'event_type', NULL),
('event-lawsuit', 'Klage', 'event_type', NULL),
('event-investigation', 'Untersuchung', 'event_type', NULL),
('event-crisis', 'Krise', 'event_type', NULL),
('event-conflict', 'Konflikt', 'event_type', NULL),
('event-accident', 'Unfall', 'event_type', NULL),
('event-disaster', 'Katastrophe', 'event_type', NULL),
('event-launch', 'Launch', 'event_type', NULL),
('event-merger-acquisition', 'Fusion / Übernahme', 'event_type', NULL),
('event-bankruptcy', 'Konkurs', 'event_type', NULL),
('event-earnings-report', 'Geschäftszahlen', 'event_type', NULL),
('event-price-change', 'Preisänderung', 'event_type', NULL),
('event-strike', 'Streik', 'event_type', NULL),
('event-protest', 'Protest', 'event_type', NULL),
('event-resignation', 'Rücktritt', 'event_type', NULL),
('event-scandal', 'Skandal', 'event_type', NULL),
('event-study-release', 'Studienveröffentlichung', 'event_type', NULL),
('event-policy-change', 'Politikänderung', 'event_type', NULL);
