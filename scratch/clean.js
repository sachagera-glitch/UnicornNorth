const fs = require('fs');
const path = require('path');

const rawNodes = [
  // Root node
  { id: 'shopify', name: 'Shopify', type: 'company', year: 2006, description: 'The modern commerce engine — Canada\'s most successful contemporary tech giant.', isUnicorn: true },

  // 2012
  { id: 'select-start-studios', name: 'Select Start Studios (S3)', type: 'company', parent: 'shopify', year: 2012, description: 'Mobile software development agency.', relationship: 'Acquisition' },
  { id: 'mcgovern-ventures', name: 'McGovern Family Investments', type: 'other', parent: 'shopify', year: 2012, description: 'Family office investment vehicle of Satish Kanwar.', relationship: 'Alumni Fund' },

  // 2013
  { id: 'jet-cooper', name: 'Jet Cooper', type: 'company', parent: 'shopify', year: 2013, description: 'Prominent Toronto design and user experience agency.', relationship: 'Acquisition' },

  // 2014
  { id: 'ordercup', name: 'Ordercup', type: 'company', parent: 'shopify', year: 2014, description: 'B2B e-commerce marketplace and shipping/logistics.', relationship: 'Alumni Startup' },

  // 2015
  { id: 'welldone', name: 'Welldone', type: 'company', parent: 'shopify', year: 2015, description: 'Web development agency.', relationship: 'Acquisition' },
  { id: 'kaner-ventures', name: 'Kaner Ventures', type: 'other', parent: 'shopify', year: 2015, description: 'Early-stage venture fund founded by Satish Kanwar.', relationship: 'Alumni Fund' },
  { id: 'mello-ventures', name: 'Mello Ventures', type: 'other', parent: 'shopify', year: 2015, description: 'Ecosystem investment fund founded by Craig Miller.', relationship: 'Alumni Fund' },
  { id: 'khyent', name: 'Khyent', type: 'company', parent: 'shopify', year: 2015, description: 'Robotic cleaning & AI dev.', relationship: 'Alumni Startup' },
  { id: 'active0', name: 'Active0', type: 'company', parent: 'shopify', year: 2015, description: 'Issue tracking & service for cloud services.', relationship: 'Alum Investment' },

  // 2016
  { id: 'kit', name: 'Kit', type: 'company', parent: 'shopify', year: 2016, description: 'Conversational marketing app.', relationship: 'Acquisition' },
  { id: 'tiny-hearts', name: 'Tiny Hearts', type: 'company', parent: 'shopify', year: 2016, description: 'Developer of mobile apps including Wake Alarm.', relationship: 'Acquisition' },
  { id: 'no-commerce', name: 'No-Commerce', type: 'company', parent: 'shopify', year: 2016, description: 'Mobile theme editor.', relationship: 'Alumni Startup' },
  { id: 'ada', name: 'Ada', type: 'company', parent: 'shopify', year: 2016, description: 'AI-powered customer service platform.', relationship: 'Alumni Startup', isUnicorn: true },

  // 2017
  { id: 'manifold', name: 'Manifold', type: 'company', parent: 'shopify', year: 2017, description: 'Discover, buy & manage developer APIs.', relationship: 'Alum Investment' },
  { id: 'integrate-ai', name: 'Integrate.ai', type: 'company', parent: 'shopify', year: 2017, description: 'Machine learning tools for developers to apply AI.', relationship: 'Alum Investment' },
  { id: 'hubba', name: 'Hubba', type: 'company', parent: 'shopify', year: 2017, description: 'Commerce website and community.', relationship: 'Alum Investment' },
  { id: 'victor-miller-foundation', name: 'Victor Miller Foundation', type: 'other', parent: 'shopify', year: 2017, description: 'Philanthropic funding for developer education.', relationship: 'Alumni Fund' },
  { id: 'wrm-brands', name: 'WRM Brands', type: 'company', parent: 'shopify', year: 2017, description: 'Consumer brand portfolio.', relationship: 'Alumni Startup' },

  // 2018
  { id: 'raven-telemetry', name: 'Raven Telemetry', type: 'company', parent: 'shopify', year: 2018, description: 'Mobile software & AI manufacturing profitability.', relationship: 'Alum Investment' },
  { id: 'convential', name: 'Convential', type: 'company', parent: 'shopify', year: 2018, description: 'Ecommerce logistics and sales.', relationship: 'Alumni Startup' },
  { id: 'drop', name: 'Drop', type: 'company', parent: 'shopify', year: 2018, description: 'E-commerce loyalty app.', relationship: 'Alum Investment' },
  { id: 'carrot-page', name: 'Carrot Page', type: 'company', parent: 'shopify', year: 2018, description: 'On-demand & personalized art.', relationship: 'Alum Investment' },

  // 2019
  { id: 'six-river-systems', name: '6 River Systems', type: 'company', parent: 'shopify', year: 2019, description: 'Warehouse collaborative robots.', relationship: 'Acquisition' },
  { id: 'handshake', name: 'Handshake', type: 'company', parent: 'shopify', year: 2019, description: 'B2B e-commerce marketplace.', relationship: 'Acquisition' },
  { id: 'roach-capital', name: 'Roach Capital', type: 'other', parent: 'shopify', year: 2019, description: 'Venture capital fund founded by Fahd Ananta.', relationship: 'Alumni Fund' },
  { id: 'tonal', name: 'Tonal', type: 'company', parent: 'shopify', year: 2019, description: 'Home gym smart fitness & logistics.', relationship: 'Alumni Startup' },
  { id: 'helpful', name: 'Helpful', type: 'company', parent: 'shopify', year: 2019, description: 'Asynchronous video messaging and AI audio/video.', relationship: 'Acquisition' },
  { id: 'optavel', name: 'Optavel', type: 'company', parent: 'shopify', year: 2019, description: 'Moral developer portal for APIs.', relationship: 'Alumni Startup' },
  { id: 'freedom-robotics', name: 'Freedom Robotics', type: 'company', parent: 'shopify', year: 2019, description: 'Robotics development & deployment platform.', relationship: 'Alumni Startup' },
  { id: 'artisan', name: 'Artisan', type: 'company', parent: 'shopify', year: 2019, description: 'App that helps merchants manage returns.', relationship: 'Alumni Startup' },
  { id: 'orion', name: 'Orion', type: 'company', parent: 'shopify', year: 2019, description: 'Ecosystem scaling and infrastructure.', relationship: 'Alumni Startup' },
  { id: 'tobi-test', name: 'Tobi Software', type: 'company', parent: 'shopify', year: 2019, description: 'Ecommerce developer tools.', relationship: 'Alumni Startup' },
  { id: 'apricot', name: 'Apricot', type: 'company', parent: 'shopify', year: 2019, description: 'Grocery delivery platform connecting farmers & shoppers.', relationship: 'Alumni Startup' },
  { id: 'choco', name: 'Choco', type: 'company', parent: 'shopify', year: 2019, description: 'Innovative footwear brand.', relationship: 'Alum Investment' },
  { id: 'float', name: 'Float', type: 'company', parent: 'shopify', year: 2019, description: 'Business expense & card platform.', relationship: 'Alumni Startup' },

  // 2020
  { id: 'postera', name: 'PostEra', type: 'company', parent: 'shopify', year: 2020, description: 'Harnesses AI and robotics to accelerate drug discovery.', relationship: 'Alum Investment' },
  { id: 'afterward', name: 'Afterward', type: 'company', parent: 'shopify', year: 2020, description: 'End-of-life services & grief tech.', relationship: 'Alumni Startup' },
  { id: 'neo-financial', name: 'Neo Financial', type: 'company', parent: 'shopify', year: 2020, description: 'Fintech services.', relationship: 'Alum Investment', isUnicorn: true },
  { id: 'devs-association', name: 'Devs Association', type: 'other', parent: 'shopify', year: 2020, description: 'Alliance to launch global blockchain.', relationship: 'Corporate Investment' },
  { id: 'wippo', name: 'Wippo', type: 'company', parent: 'shopify', year: 2020, description: 'Wippo helps people create and run in-person events.', relationship: 'Alum Investment' },
  { id: 'runway', name: 'Runway', type: 'company', parent: 'shopify', year: 2020, description: 'AI animation for ecommerce.', relationship: 'Partner Investment' },
  { id: 'witi', name: 'Witi', type: 'company', parent: 'shopify', year: 2020, description: 'Witi is an API tool for developers.', relationship: 'Alum Investment' },
  { id: 'alan', name: 'Alan', type: 'company', parent: 'shopify', year: 2020, description: 'Online digital insurance services for business.', relationship: 'Alum Investment' },
  { id: 'wilio-ai', name: 'Wilio-AI', type: 'company', parent: 'shopify', year: 2020, description: 'AI agent workspace tracker.', relationship: 'Alumni Startup' },
  { id: 'koplon', name: 'Koplon', type: 'company', parent: 'shopify', year: 2020, description: 'AI agents secure access to APIs.', relationship: 'Alumni Startup' },
  { id: 'affirm', name: 'Affirm Holdings', type: 'company', parent: 'shopify', year: 2020, description: 'Buy now pay later financing.', relationship: 'Partner Investment' },
  { id: 'maple', name: 'Maple', type: 'company', parent: 'shopify', year: 2020, description: 'Household management app.', relationship: 'Alumni Startup' },

  // 2021
  { id: 'goodgout', name: 'GoodGout', type: 'company', parent: 'shopify', year: 2021, description: 'Online food store delivers a range of goods.', relationship: 'Alum Investment' },
  { id: 'gadget', name: 'Gadget', type: 'company', parent: 'shopify', year: 2021, description: 'Dev platform for Shopify apps.', relationship: 'Alumni Startup' },
  { id: 'returnbear', name: 'ReturnBear', type: 'company', parent: 'shopify', year: 2021, description: 'Facilitates returns.', relationship: 'Alumni Startup' },
  { id: 'supergreat', name: 'Supergreat', type: 'company', parent: 'shopify', year: 2021, description: 'Live shopping social commerce app (exited).', relationship: 'Partner Investment' },
  { id: 'embrace', name: 'Embrace', type: 'company', parent: 'shopify', year: 2021, description: 'Observability for mobile and web, built on OpenTelemetry.', relationship: 'Alum Investment' },
  { id: 'kranial', name: 'Kranial', type: 'company', parent: 'shopify', year: 2021, description: 'Connect IoT devices through satellites and cellular grids.', relationship: 'Alum Investment' },
  { id: 'plato', name: 'Plato', type: 'company', parent: 'shopify', year: 2021, description: 'Corporate card & spend management.', relationship: 'Alumni Startup' },
  { id: 'silo', name: 'Silo', type: 'company', parent: 'shopify', year: 2021, description: 'App to track/pay for restaurant repair/maintenance.', relationship: 'Alum Investment' },
  { id: 'disco', name: 'Disco (Co-op Commerce)', type: 'company', parent: 'shopify', year: 2021, description: 'Post-purchase upsells.', relationship: 'Partner Investment' },
  { id: 'commit', name: 'Commit', type: 'company', parent: 'shopify', year: 2021, description: 'Professional network for startup engineers.', relationship: 'Alum Investment' },
  { id: 'creative-layer', name: 'Creative Layer', type: 'company', parent: 'shopify', year: 2021, description: 'Print-on-demand for personalized products.', relationship: 'Alum Investment' },
  { id: 'ipaid', name: 'iPaid', type: 'company', parent: 'shopify', year: 2021, description: 'Connects brands with influencers to develop social media presence.', relationship: 'Alum Investment' },
  { id: 'primer-ar', name: 'Primer AR', type: 'company', parent: 'shopify', year: 2021, description: 'Augmented reality app to see custom walls & floors.', relationship: 'Acquisition' },
  { id: 'flow-commerce', name: 'Flow Commerce', type: 'company', parent: 'shopify', year: 2021, description: 'Cross-border e-commerce for retail brands (exited).', relationship: 'Partner Investment' },
  { id: 'sondr', name: 'Sondr', type: 'company', parent: 'shopify', year: 2021, description: 'Consumer-to-consumer app for selling clothes by video.', relationship: 'Acquisition' },
  { id: 'onepassword', name: '1Password', type: 'company', parent: 'shopify', year: 2021, description: 'Password manager for storing personal/credit card info.', relationship: 'Alum Investment', isUnicorn: true },
  { id: 'yotpo', name: 'Yotpo', type: 'company', parent: 'shopify', year: 2021, description: 'Features for growth/sales.', relationship: 'Partner Investment' },
  { id: 'tapestry', name: 'Tapestry', type: 'company', parent: 'shopify', year: 2021, description: 'Enables merchants to view map insights.', relationship: 'Partner Investment' },
  { id: 'global-e', name: 'Global-E Online', type: 'company', parent: 'shopify', year: 2021, description: 'Supports cross-border e-commerce.', relationship: 'Partner Investment' },
  { id: 'bench-accounting', name: 'Bench Accounting', type: 'company', parent: 'shopify', year: 2021, description: 'Financial, tax & bookkeeping services.', relationship: 'Partner Investment' },
  { id: 'salsify', name: 'Salsify', type: 'company', parent: 'shopify', year: 2021, description: 'Product Experience Management (PIM).', relationship: 'Partner Investment' },
  { id: 'octane-ai', name: 'Octane AI', type: 'company', parent: 'shopify', year: 2021, description: 'Improve its API to help merchants business data.', relationship: 'Partner Investment' },
  { id: 'loop-returns', name: 'Loop Returns', type: 'company', parent: 'shopify', year: 2021, description: 'Automates product returns.', relationship: 'Partner Investment' },
  { id: 'tindraderm', name: 'Tindraderm', type: 'other', parent: 'shopify', year: 2021, description: 'Invests in medical start-up firms.', relationship: 'Alumni Fund' },
  { id: 'highbeam', name: 'Highbeam', type: 'company', parent: 'shopify', year: 2021, description: 'Fintech & banking for brands.', relationship: 'Alumni Startup' },
  { id: 'backbone-angels', name: 'Backbone Angels', type: 'other', parent: 'shopify', year: 2021, description: 'Female leaders at Shopify investing in female & diverse founders.', relationship: 'Alumni Fund' },
  { id: 'pipe', name: 'Pipe', type: 'company', parent: 'shopify', year: 2021, description: 'Loans against recurring revenues.', relationship: 'Partner Investment' },
  { id: 'buyfi', name: 'Buyfi', type: 'company', parent: 'shopify', year: 2021, description: 'Connects store to local delivery services.', relationship: 'Partner Investment' },
  { id: 'descript', name: 'Descript', type: 'company', parent: 'shopify', year: 2021, description: 'Editor converts audio into text for editing.', relationship: 'Alum Investment' },
  { id: 'slamcore', name: 'Slamcore', type: 'company', parent: 'shopify', year: 2021, description: 'Visual positioning algorithms for robots & drones.', relationship: 'Alum Investment' },
  { id: 'gemini-ventures', name: 'Gemini Ventures', type: 'other', parent: 'shopify', year: 2021, description: 'Ecosystem venture capital fund founded by Sergio Anastasidis.', relationship: 'Alumni Fund' },
  { id: 'foxglove', name: 'Foxglove', type: 'company', parent: 'shopify', year: 2021, description: 'Empowers robotics teams to visually debug and train robots.', relationship: 'Alum Investment' },
  { id: 'synthetical', name: 'Synthetical', type: 'company', parent: 'shopify', year: 2021, description: 'Autonomous AI bookkeeping for startups.', relationship: 'Alumni Startup' },
  { id: 'cortex-ai', name: 'Cortex AI', type: 'company', parent: 'shopify', year: 2021, description: 'Robotics engineering.', relationship: 'Alum Investment' },
  { id: 'spellbook', name: 'Spellbook', type: 'company', parent: 'shopify', year: 2021, description: 'Generative AI assistant for lawyers.', relationship: 'Alum Investment' },
  { id: 'lili', name: 'Lili', type: 'company', parent: 'shopify', year: 2021, description: 'Tax & accounting services.', relationship: 'Partner' },
  { id: 'midhealth', name: 'Midhealth', type: 'company', parent: 'shopify', year: 2021, description: 'Healthcare provider app for booking, billing, analytics, etc.', relationship: 'Alum Investment' },
  { id: 'sim', name: 'Sim', type: 'company', parent: 'shopify', year: 2021, description: 'AI platform to automate/sync workflow data.', relationship: 'Alum Investment' },
  { id: 'augment', name: 'Augment', type: 'company', parent: 'shopify', year: 2021, description: 'AI agents for logistics/freight.', relationship: 'Alumni Startup' },
  { id: 'tempo', name: 'Tempo', type: 'company', parent: 'shopify', year: 2021, description: 'Layer-1 blockchain.', relationship: 'Partner Investment' },
  { id: 'pocus', name: 'Pocus', type: 'company', parent: 'shopify', year: 2021, description: 'Professional AI assistant for developers.', relationship: 'Partner Investment' },
  { id: 'infinis-digital', name: 'Infinis Digital', type: 'company', parent: 'shopify', year: 2021, description: 'Creative digital content platform.', relationship: 'Partner Investment' },
  { id: 'sendy', name: 'Sendy', type: 'company', parent: 'shopify', year: 2021, description: 'Headless Content Management.', relationship: 'Partner Investment' },
  { id: 'savage-fund', name: 'The Savage Fund', type: 'other', parent: 'shopify', year: 2021, description: 'Philanthropic vehicle established by Harley Finkelstein.', relationship: 'Alumni Fund' },
  { id: 'pinpoint', name: 'Pinpoint', type: 'company', parent: 'shopify', year: 2021, description: 'API service that bridges distributed data for integration.', relationship: 'Alum Investment' },
  { id: 'anything', name: 'Anything', type: 'company', parent: 'shopify', year: 2021, description: 'AI API-ago builder.', relationship: 'Alum Investment' },
  { id: 'realworld', name: 'Realworld', type: 'company', parent: 'shopify', year: 2021, description: 'Agentless home-buying platform.', relationship: 'Alum Investment' },
  { id: 'manifest-labs', name: 'Manifest Labs', type: 'company', parent: 'shopify', year: 2021, description: 'Decentralized AI infrastructure company.', relationship: 'Alum Investment' },
  { id: 'sundial', name: 'Sundial', type: 'company', parent: 'shopify', year: 2021, description: 'AI analytics platform that helps business leaders make smarter decisions.', relationship: 'Partner Investment' },
  { id: 'koyo', name: 'Koyo', type: 'company', parent: 'shopify', year: 2021, description: 'AI system that performs due diligence for private-market investors.', relationship: 'Alum Investment' },
  { id: 'seaplane', name: 'Seaplane', type: 'company', parent: 'shopify', year: 2021, description: 'AI coding tool for developers (exited).', relationship: 'Partner Investment' },
  { id: 'pallet', name: 'Pallet', type: 'company', parent: 'shopify', year: 2021, description: 'Subscription tool for creators and communities.', relationship: 'Alum Investment' },
  { id: 'monda', name: 'Monda', type: 'company', parent: 'shopify', year: 2021, description: 'AI chatbot that translates & customizes conversations.', relationship: 'Alum Investment' },
  { id: 'hurry-up', name: 'Hurry-Up', type: 'company', parent: 'shopify', year: 2021, description: 'AI platform for content creators and brands to get paid faster.', relationship: 'Alumni Startup' },

  // 2022
  { id: 'flexport', name: 'Flexport', type: 'company', parent: 'shopify', year: 2022, description: 'Fulfillment network (minor equity stake transfer).', relationship: 'Partner Investment' },
  { id: 'triple-whale', name: 'Triple Whale', type: 'company', parent: 'shopify', year: 2022, description: 'Consolidate analytics in one place and applies AI.', relationship: 'Partner Investment' },
  { id: 'ultravox-ai', name: 'Ultravox.ai', type: 'company', parent: 'shopify', year: 2022, description: 'Voice-native AI (formerly Poly AI).', relationship: 'Alumni Startup' },
  { id: 'metronome', name: 'Metronome', type: 'company', parent: 'shopify', year: 2022, description: 'Employee management software for remote-first teams.', relationship: 'Corporate Investment' },
  { id: 'sequence', name: 'Sequence', type: 'company', parent: 'shopify', year: 2022, description: 'Blockchain infrastructure company.', relationship: 'Alum Investment' },
  { id: 'wilo', name: 'Wilo', type: 'company', parent: 'shopify', year: 2022, description: 'Empowers diverse developers.', relationship: 'Alum Investment' },
  { id: 'remix', name: 'Remix', type: 'company', parent: 'shopify', year: 2022, description: 'Framework for building Shopify apps.', relationship: 'Acquisition' },
  { id: 'stripe', name: 'Stripe', type: 'company', parent: 'shopify', year: 2022, description: 'Digitally coding cards sent from mobile phones.', relationship: 'Corporate Investment' },
  { id: 'wati', name: 'WATI', type: 'company', parent: 'shopify', year: 2022, description: 'Personalized software to customers via WhatsApp.', relationship: 'Partner Investment' },
  { id: 'alavya', name: 'Alavya', type: 'company', parent: 'shopify', year: 2022, description: 'Email marketing.', relationship: 'Partner Investment' },
  { id: 'keen-technologies', name: 'Keen Technologies', type: 'company', parent: 'shopify', year: 2022, description: 'AGI under the guidance of John Carmack.', relationship: 'Alum Investment' },
  { id: 'single', name: 'Single', type: 'company', parent: 'shopify', year: 2022, description: 'Web3 commerce tools.', relationship: 'Partner Investment' },
  { id: 'stellar-live-studios', name: 'Stellar Live Studios', type: 'company', parent: 'shopify', year: 2022, description: 'Sports & entertainment platform.', relationship: 'Alum Investment' },
  { id: 'gorgias', name: 'Gorgias', type: 'company', parent: 'shopify', year: 2022, description: 'AI-driven software to customer service queries (partner).', relationship: 'Partner Investment' },
  { id: 'tandem', name: 'Tandem', type: 'company', parent: 'shopify', year: 2022, description: 'Web3 tools to simplify building blockchain apps.', relationship: 'Partner Investment' },
  { id: 'satis', name: 'Satis', type: 'company', parent: 'shopify', year: 2022, description: 'B2B food distribution marketplace.', relationship: 'Alumni Startup' },
  { id: 'deliverr', name: 'Deliverr', type: 'company', parent: 'shopify', year: 2022, description: 'U.S. fulfillment network.', relationship: 'Acquisition' },
  { id: 'crossing-minds', name: 'Crossing Minds', type: 'company', parent: 'shopify', year: 2022, description: 'AI-powered recommendation platform (acquired by Spotify).', relationship: 'Corporate Investment' },
  { id: 'flare-systems', name: 'Flare Systems', type: 'company', parent: 'shopify', year: 2022, description: 'Cyber threat detection.', relationship: 'Alumni Startup' },
  { id: 'meter', name: 'Meter', type: 'company', parent: 'shopify', year: 2022, description: 'Managed network services and connectivity.', relationship: 'Alum Investment' },
  { id: 'legacy', name: 'Legacy', type: 'company', parent: 'shopify', year: 2022, description: 'Open-source tools and connection-based sales.', relationship: 'Alum Investment' },
  { id: 'primer', name: 'Primer', type: 'company', parent: 'shopify', year: 2022, description: 'Making kids more ambitious, creative, etc.', relationship: 'Alum Investment' },
  { id: 'pine-north', name: 'Pine North', type: 'company', parent: 'shopify', year: 2022, description: 'Autonomous & healthcare platform.', relationship: 'Alumni Startup' },
  { id: 'shippo', name: 'Shippo', type: 'company', parent: 'shopify', year: 2022, description: 'Global shipping platform.', relationship: 'Partner Investment' },
  { id: 'dovetail', name: 'Dovetail', type: 'company', parent: 'shopify', year: 2022, description: 'Helps merchants with influencer marketing.', relationship: 'Acquisition' },
  { id: 'creator-now', name: 'Creator Now', type: 'company', parent: 'shopify', year: 2022, description: 'Creator economy education.', relationship: 'Alumni Startup' },
  { id: 'shakepay', name: 'Shakepay', type: 'company', parent: 'shopify', year: 2022, description: 'Ushering on the Bitcoin Golden Age.', relationship: 'Alum Investment' },

  // 2023
  { id: 'faire', name: 'Faire', type: 'company', parent: 'shopify', year: 2023, description: 'Wholesale marketplace for Shopify stores.', relationship: 'Partner Investment' },
  { id: 'vivid-poster', name: 'Vivid Poster', type: 'other', parent: 'shopify', year: 2023, description: 'Investments made by Harley Finkelstein & wife.', relationship: 'Alumni Fund' },
  { id: 'mentla', name: 'Mentla', type: 'company', parent: 'shopify', year: 2023, description: 'Solutions for managing private assets.', relationship: 'Alum Investment' },
  { id: 'ten-key-labs', name: 'Ten Key Labs', type: 'company', parent: 'shopify', year: 2023, description: 'Transparent OS for bringing programmable money to businesses.', relationship: 'Alum Investment' },
  { id: 'triggi', name: 'Triggi', type: 'company', parent: 'shopify', year: 2023, description: 'AI-driven account management.', relationship: 'Alumni Startup' },
  { id: 'turbopuffer', name: 'Turbopuffer', type: 'company', parent: 'shopify', year: 2023, description: 'AI analytics system that uses search engine.', relationship: 'Alumni Startup', isUnicorn: true },
  { id: 'hyperease', name: 'Hyperease', type: 'company', parent: 'shopify', year: 2023, description: 'App empowering team messaging, search & building credit.', relationship: 'Alum Investment' },
  { id: 'sharpcult', name: 'Sharpcult', type: 'company', parent: 'shopify', year: 2023, description: 'AI-powered game building.', relationship: 'Alumni Startup' },
  { id: 'mamba', name: 'Mamba', type: 'company', parent: 'shopify', year: 2023, description: 'Financial software for revenue merchants.', relationship: 'Corporate Investment' },
  { id: 'trol', name: 'Trol', type: 'company', parent: 'shopify', year: 2023, description: 'SaaS embedded bookkeeping.', relationship: 'Alumni Startup' },
  { id: 'halofine', name: 'Halofine', type: 'company', parent: 'shopify', year: 2023, description: 'Speeds up dev cycles and cuts cloud cost.', relationship: 'Alum Investment' },

  // 2024
  { id: 'rustlab', name: 'RustLab', type: 'company', parent: 'shopify', year: 2024, description: 'AI search for ecommerce.', relationship: 'Alumni Startup' },
  { id: 'alfalfa', name: 'Alfalfa', type: 'company', parent: 'shopify', year: 2024, description: 'Infrastructure for wholesale businesses.', relationship: 'Alum Investment' },
  { id: 'actio', name: 'Actio', type: 'company', parent: 'shopify', year: 2024, description: 'B2B e-commerce finance tool.', relationship: 'Partner Investment' },
  { id: 'crystl', name: 'Crystl', type: 'company', parent: 'shopify', year: 2024, description: 'Agentic B2B e-commerce network.', relationship: 'Partner Investment' },
  { id: 'breez', name: 'Breez', type: 'company', parent: 'shopify', year: 2024, description: 'Crypto user interface.', relationship: 'Partner Investment' },
  { id: 'liquid-ai', name: 'Liquid AI', type: 'company', parent: 'shopify', year: 2024, description: 'AI recommender and search models.', relationship: 'Partner Investment' },
  { id: 'melio', name: 'Melio', type: 'company', parent: 'shopify', year: 2024, description: 'B2B payments.', relationship: 'Corporate Investment' },
  { id: 'beautylish', name: 'Beautylish', type: 'company', parent: 'shopify', year: 2024, description: 'Native iOS and Android apps.', relationship: 'Alumni Startup' },
  { id: 'socket', name: 'Socket', type: 'company', parent: 'shopify', year: 2024, description: 'Developer-first security platform protecting apps.', relationship: 'Alum Investment' },
  { id: 'lightdash', name: 'Lightdash', type: 'company', parent: 'shopify', year: 2024, description: 'Business intelligence tool with AI analyst.', relationship: 'Partner Investment' },
  { id: 'raycast', name: 'Raycast', type: 'company', parent: 'shopify', year: 2024, description: 'Command bar for developers.', relationship: 'Alum Investment' },
  { id: 'channelape', name: 'ChannelApe', type: 'company', parent: 'shopify', year: 2024, description: 'Supply chain platform for D2C businesses.', relationship: 'Acquisition' },
  { id: 'convergence', name: 'Convergence', type: 'company', parent: 'shopify', year: 2024, description: 'AI agents platform for B2B businesses (acquired by Salesforce).', relationship: 'Alumni Startup' },
  { id: 'physical-intelligence', name: 'Physical Intelligence', type: 'company', parent: 'shopify', year: 2024, description: 'AI models for robots to learn vs being programmed.', relationship: 'Partner Investment' },
  { id: 'fleet', name: 'Fleet', type: 'company', parent: 'shopify', year: 2024, description: 'B2B market for wholesale, second hand clothes.', relationship: 'Partner Investment' },
  { id: 'checkout-blocks', name: 'Checkout Blocks', type: 'company', parent: 'shopify', year: 2024, description: 'No-code customizations for checkout.', relationship: 'Acquisition' },
  { id: 'threads', name: 'Threads', type: 'company', parent: 'shopify', year: 2024, description: 'Workplace messaging & remote ops.', relationship: 'Acquisition' },
  { id: 'perplexity', name: 'Perplexity', type: 'company', parent: 'shopify', year: 2024, description: 'AI-powered platform that references info from web.', relationship: 'Partner Investment' },
  { id: 'entropy-ai', name: 'Entropy AI', type: 'company', parent: 'shopify', year: 2024, description: 'Building a probabilistic computer to do AI.', relationship: 'Corporate Investment' }
];

// Deduplicate nodes by ID
const seen = new Set();
const cleanNodes = [];
for (const node of rawNodes) {
  if (!seen.has(node.id)) {
    seen.add(node.id);
    cleanNodes.push(node);
  }
}

console.log(`Original count: ${rawNodes.length}, Deduplicated count: ${cleanNodes.length}`);

// We will load the lineageData.ts file, remove the end of the file and replace it.
const filepath = path.join(__dirname, '../src/data/lineageData.ts');
let content = fs.readFileSync(filepath, 'utf8');

// Find the position of NORTEL_DATA or similar
// We will replace COGNOS_DATA and everything after it.
const targetIdx = content.indexOf('export const LINEAGE_ROOTS');
if (targetIdx === -1) {
  console.error('Could not find LINEAGE_ROOTS in file!');
  process.exit(1);
}

// Slice the content before export const LINEAGE_ROOTS
let cleanContent = content.substring(0, targetIdx);

// Append the SHOPIFY_DATA array definition
cleanContent += `export const SHOPIFY_DATA: LineageNode[] = [\n`;
for (const node of cleanNodes) {
  cleanContent += `  {\n`;
  for (const [key, val] of Object.entries(node)) {
    if (typeof val === 'string') {
      cleanContent += `    ${key}: '${val.replace(/'/g, "\\'")}',\n`;
    } else if (typeof val === 'number' || typeof val === 'boolean') {
      cleanContent += `    ${key}: ${val},\n`;
    }
  }
  cleanContent += `  },\n`;
}
cleanContent += `];\n\n`;

// Append the new LINEAGE_ROOTS definition
cleanContent += `export const LINEAGE_ROOTS = {\n` +
`  nortel: {\n` +
`    name: 'Nortel & BNR',\n` +
`    data: NORTEL_DATA,\n` +
`    description: 'The \"Silicon Valley North\" legacy — from Northern Electric to hundreds of telecom, optical, and software spinoffs.'\n` +
`  },\n` +
`  nrc_gov: {\n` +
`    name: 'NRC & Government',\n` +
`    data: NRC_GOV_DATA,\n` +
`    description: 'Government influence and the National Research Council (NRC) seeding deep-tech spinoffs in defence, aerospace, and computing since the mid-20th century.'\n` +
`  },\n` +
`  cognos: {\n` +
`    name: 'Cognos',\n` +
`    data: COGNOS_DATA,\n` +
`    description: 'The sprawling ecosystem seeded by Canada\\'s first major software success story, spanning business intelligence, telecommunications software, and early web platforms.'\n` +
`  },\n` +
`  shopify: {\n` +
`    name: 'Shopify',\n` +
`    data: SHOPIFY_DATA,\n` +
`    description: 'The modern commerce engine — tracing the lineage of Canada\\'s most successful contemporary tech giant.'\n` +
`  }\n` +
`};\n`;

fs.writeFileSync(filepath, cleanContent, 'utf8');
console.log('Successfully updated lineageData.ts!');
