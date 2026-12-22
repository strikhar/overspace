"""
Overspace — site content.
Edit this file, then run:  python3 scripts/build.py
Every page (home, work, case studies, studio) is generated from here.
"""

SITE = {
    "name": "Overspace",
    "url": "https://overspace.co",
    "email": "hi@overspace.co",
    "tagline": "AI-first product design agency",
    "description": "Overspace is an AI-first product design agency for startups and growing teams. AI speeds up the making, senior designers make the decisions: AI products, MVPs, SaaS and redesigns.",
    "og_image": "og-image.png",
    "social": [("LinkedIn", "https://www.linkedin.com/company/overspace/"), ("Dribbble", "https://dribbble.com/overspace")],
}

CITIES = [
    {"name": "New York", "tz": "America/New_York"},
    {"name": "Barcelona", "tz": "Europe/Madrid"},
]

CLIENTS = [
    "Giftly", "Seated", "Atrium", "Nifty", "HousingAnywhere", "SOAX", "Showcase", "SpringML",
    "Matter", "Variant 3D", "Flex", "Impulse", "Method", "Ring4", "Corner Table", "Dat.ai",
    "Synchro", "Agenteur", "Hirement",
]

# Headline numbers on the home page. Keep them true.
STATS = [
    {"num": "10", "sup": "+", "text": "Years designing and shipping digital products."},
    {"num": "8", "sup": "", "text": "Industries, from public health to live music."},
    # Virginia Department of Health, 14 January 2022: vdh.virginia.gov/?p=4905
    {"num": "2.5", "sup": "M+", "text": "Virginians on COVIDWISE, a state health app we designed."},
    # "Nearly $650m", Sofar Sounds via Music Business Worldwide
    {"num": "650", "sup": "M", "prefix": "~$", "text": "In artist ticket and merch sales on a platform we designed."},
]

INDUSTRIES = [
    {"name": "Commerce & gifting", "clients": "Giftly, Variant 3D, Flex, Method", "img": "assets/work/giftly/home-marketplace.webp", "href": "work/giftly.html"},
    {"name": "Music & entertainment", "clients": "Seated, Showcase", "img": "assets/work/seated/interstitial-dark.webp", "href": "work/seated.html"},
    {"name": "Health & wellbeing", "clients": "SlowCOVIDNC, COVIDWISE, Matter", "img": "assets/work/covid-apps/slowcovidnc-collage.webp", "href": "work/covid-apps.html"},
    {"name": "Sales & B2B SaaS", "clients": "Atrium, Impulse", "img": "assets/work/atriumhq/sales-coach.webp", "href": "work/atriumhq.html"},
    {"name": "HR tech & AI", "clients": "Agenteur, Hirement", "img": "assets/work/agenteur/candidate-score.webp", "href": "work/agenteur.html"},
    {"name": "Data & developer tools", "clients": "SOAX, SpringML, Dat.ai", "img": "assets/work/soax/pricing.webp", "href": "work/soax.html"},
    {"name": "Productivity & comms", "clients": "Nifty, Synchro, Ring4", "img": "assets/work/nifty/tasks-kanban.webp", "href": "work/nifty.html"},
    {"name": "Proptech & hospitality", "clients": "HousingAnywhere, Corner Table", "img": "assets/work/housinganywhere/hero-devices.webp", "href": "work/housinganywhere.html"},
]

# "page" = the service page this row links to (scripts/services.py).
SERVICES = [
    {"name": "AI product design", "page": "ai-product-design", "text": "Scores, insights and assistants people can check. We design what the AI says, what it shows as evidence, and what happens when it's wrong.", "chips": ["AI features", "Explainable scores", "Assistants", "Coded prototypes"]},
    {"name": "Product strategy", "page": "product-strategy", "text": "Getting to the right problem before we design a single screen. We map the business, the users and the constraints, then agree on what to build first.", "chips": ["Discovery workshops", "Opportunity mapping", "Roadmaps", "Success metrics"]},
    {"name": "User research", "page": "product-strategy", "text": "Interviews and usability testing with real users, not just stakeholders. Every project starts with conversations, and keeps going with them.", "chips": ["Interviews", "Usability testing", "In-product surveys", "Analytics & A/B tests"]},
    {"name": "Rapid prototyping", "page": "rapid-prototyping", "text": "Clickable prototypes in days, so ideas get tested before they get built. Often coded, with AI doing the heavy lifting.", "chips": ["Clickable prototypes", "Coded prototypes", "Concept sprints"]},
    {"name": "UI/UX design", "page": "product-design", "text": "Zero-to-one MVPs, new features, and sharpening what's already live. Web, iOS, Android, Mac, and email.", "chips": ["0→1 MVPs", "Product redesigns", "Feature design", "Mobile apps", "Dashboards"]},
    {"name": "Design systems", "page": "design-systems", "text": "Tokens, components and patterns your team can keep building on after we've gone. Handed off so engineers can map them one to one.", "chips": ["Tokens", "Component libraries", "Storybook", "Documentation"]},
    {"name": "Brand & marketing sites", "page": "marketing-sites", "text": "Identities and sites that look like the same company as the product. From a logo to thirty-page marketing systems.", "chips": ["Logos & identity", "Marketing sites", "Launch pages"]},
]

PROCESS = [
    {"name": "Research", "text": "We understand the problem, the people and the numbers before designing anything."},
    {"name": "Concept", "text": "A few directions, argued for and tested quickly. We pick one together."},
    {"name": "Wireframes", "text": "Structure and flows first, often as coded prototypes built in days."},
    {"name": "Interface", "text": "The real thing, on a system your engineers can build from."},
    {"name": "Ship & iterate", "text": "We stay through launch, measure, and keep sharpening."},
]

TESTIMONIALS = [
    {"quote": "Overspace is one of the best design teams we've worked with. Their work has the power to change your business.", "name": "Djordy Seelmann", "role": "Former CEO, HousingAnywhere", "photo": "assets/clients/djordy-seelmann.webp", "case": "housinganywhere"},
    {"quote": "The first thing any user comments on is our clean, playful UI and straightforward UX. All I sent them was a Dropbox Paper file. In a crowded market, we couldn't have stood out without them.", "name": "Amay Sheth", "role": "Co-founder & CEO, Showcase", "photo": "assets/clients/amay-sheth.webp"},
    {"quote": "Landing page building is a complex topic, and they nailed it. Smart, committed to success, and a pleasure to work with. I cannot recommend Overspace higher.", "name": "Vincent Chevalier", "role": "Founder, Impulse Analytics", "photo": "assets/clients/vincent-chevalier.webp"},
]

# Team. Each person has a card on the studio page and opens as a dialog.
# work = (label, case-study slug or ""). Facts come from public profiles; keep them checked.
TEAM = [
    {"name": "Illia Strikhar", "role": "Co-founder · Design Director", "city": "New York", "photo": "assets/team/illia.webp",
     "bio": "Ten years of zero-to-one products, from Nifty's first MVP to the first state COVID-19 exposure app in the US.",
     "about": ["Illia leads design and is usually the first person you talk to.",
               "Past work includes Nifty, from its first MVP to four platforms, and two state COVID-19 exposure apps, one of them the first in the US."],
     "skills": ["Product strategy", "Zero-to-one MVPs", "Design systems", "Brand identity"],
     "links": [("LinkedIn", "https://www.linkedin.com/in/strikhar/")]},
    {"name": "Dmytro Strykhar", "role": "Co-founder · Senior Product Designer", "city": "Barcelona", "photo": "assets/team/dmytro.webp",
     "bio": "Eight years designing SaaS, AI and e-commerce products. Studied philosophy, prototypes in code.",
     "about": ["Dmytro runs projects end to end, from research and workshops to A/B tests and design QA. The first days go on making sure it's the right problem.",
               "A master's in philosophy, and working prototypes built in React."],
     "skills": ["B2B SaaS", "AI products", "Growth & retention", "Design systems & Storybook", "Prototyping in code"],
     "links": [("dmy2ro.com", "https://dmy2ro.com"), ("LinkedIn", "https://www.linkedin.com/in/dmytro-strykhar-a65650194/")]},
    {"name": "Niia Bieliavtseva", "role": "Co-founder · Senior Product Designer", "city": "New York", "photo": "assets/team/niia.webp",
     "bio": "Founder turned designer. Built and sold a snack company, now designs AI products and writes the code too.",
     "about": ["Before design, Niia built Leap, a healthy snack company in Ukraine. It reached more than 1,000 shops and cafés, and was later sold.",
               "These days it's AI-first products, dashboards and complex workflows. The rule: build the thing, not the deck."],
     "skills": ["AI product design", "Design engineering", "Dashboards & data", "Mobile & iOS", "Design systems"],
     "links": [("niia.design", "https://niia.design"), ("LinkedIn", "https://www.linkedin.com/in/niia-bieliavtseva/")]},
]

PRINCIPLES = [
    {"name": "Senior, end to end", "text": "The people you meet on the first call are the people who design your product. No juniors behind a curtain, no hand-offs."},
    {"name": "Partners, not hired guns", "text": "We've built dozens of products, including our own. We care about the business outcome, not just the screens."},
    {"name": "Fast tools, human judgment", "text": "AI does the heavy lifting in production — imagery, prototypes, system scaffolding. Deciding what's right stays with us."},
]

# --------------------------------------------------------------------------
# Case studies — order = display order everywhere.
# img paths are relative to the site root. "pos" = object-position for covers.
# --------------------------------------------------------------------------
CASES = [
    {
        "slug": "giftly",
        # Living thumbnail: (image or .mp4/.webm, object-position). First frame = poster.
        "frames": [("assets/work/giftly/home-marketplace.webp", "top"), ("assets/work/giftly/calendar.webp", "top"), ("assets/work/giftly/contacts.webp", "top")],
        "client": "Giftly",
        "title": "One gift, all the best places",
        "industry": "Commerce & gifting",
        "tags": ["Consumer", "Design systems"],
        "year": "2024 — now",
        "platform": "Responsive web, email",
        "services": "Identity, design system, UX/UI",
        "url": "https://www.giftly.com",
        "summary": "We redesigned Giftly's marketplace end to end — a refreshed identity, one design system across every surface, and the consumer flows that make gifting a habit.",
        "cover": "assets/work/giftly/hero-laptop.webp", "pos": "center 40%",
        "blocks": [
            {"label": "The brief", "title": "A solid product that looked like four companies",
             "paras": ["Giftly lets you send a gift that works at any place — a restaurant, a spa, a whole city's worth of top spots — without locking the recipient into one store. The product was solid; the experience around it had grown in layers.",
                       "The brief was clear: make it feel like one product, and make the path from \u201cI need a gift\u201d to \u201csent\u201d as short as possible."],
             "points": ["Inconsistent identity: marketing, marketplace and account pages used different type, colour and components.",
                        "Too many steps to a gift: the builder asked for everything up front.",
                        "No reason to come back: gifting is seasonal and personal, but the product had no memory."]},
            {"label": "Approach", "title": "Audit, then a system",
             "paras": ["We inventoried every screen and email, grouped them by component, and rebuilt the UI as a token-based design system the engineers could map one to one. The refreshed identity kept Giftly's warmth — the yellow, the rounded shapes — and tightened everything else.",
                       "Search, the gift card builder and checkout became one continuous flow. The MultiPlace gift got a proper home on the marketplace, so the hero product no longer needed explaining."],
             "figs": [{"src": "assets/work/giftly/home-marketplace.webp", "cap": "The redesigned marketplace home — the MultiPlace gift front and centre, curator collections underneath.", "half": True},
                      {"src": "assets/work/giftly/gift-card.webp", "cap": "The gift card page: amount, design and details in one view.", "half": True}]},
            {"label": "The big idea", "title": "Give the product a memory",
             "paras": ["People don't buy gifts; they remember birthdays, holidays, and the friend who just moved. My Calendar and My Contacts turn one-off purchases into an ongoing relationship — occasions you care about, reminders, and a contact list where each person has gift ideas that fill in over time."],
             "figs": [{"src": "assets/work/giftly/calendar.webp", "cap": "My Calendar — occasions, reminders, upcoming events.", "half": True},
                      {"src": "assets/work/giftly/contacts.webp", "cap": "My Contacts — gift ideas and reminders for each person.", "half": True}]},
            {"label": "Outcome", "title": "One product, and a system that scales",
             "paras": ["One visual language across the marketplace, account and emails; a faster gift builder; and a calendar and contacts layer that makes Giftly a place people return to. We keep shipping small weekly improvements with the team."]},
        ],
    },
    {
        "slug": "atriumhq",
        # Living thumbnail: (image or .mp4/.webm, object-position). First frame = poster.
        "frames": [("assets/work/atriumhq/hero-devices.webp", "center"), ("assets/work/atriumhq/sales-coach.webp", "top"), ("assets/work/atriumhq/goals.webp", "top"), ("assets/work/atriumhq/landing-pages.webp", "top")],
        "client": "Atrium",
        "title": "Sales management that explains itself",
        "industry": "Sales & B2B SaaS",
        "tags": ["B2B SaaS", "AI", "Design systems"],
        "year": "2022 — 2024",
        "platform": "Web app, marketing site",
        "services": "Product design, design system, website",
        "url": "https://www.atriumhq.com",
        "summary": "An AI-powered sales management platform used by 150+ sales teams. We designed five core features from scratch, redesigned atriumhq.com, and built the design system shared by product, marketing and engineering.",
        "cover": "assets/work/atriumhq/hero-devices.webp", "pos": "center",
        "stats": [
            {"num": "150+", "text": "Sales teams, at companies like Figma, SalesLoft and LaunchDarkly."},
            {"num": "5", "text": "Features designed from scratch, including the flagship Sales Coach."},
            {"num": "1", "text": "Design system across the app and the marketing site."},
        ],
        "blocks": [
            {"label": "The brief", "title": "Managers don't need another chart",
             "paras": ["Sales managers drown in dashboards. Atrium's bet was that a manager needs to know which rep is slipping, why, and what to do this week. The data science was there. The product had to make it legible to someone with fifteen minutes between calls."]},
            {"label": "Sales Coach", "title": "Insight, evidence, action",
             "paras": ["Atrium already knew that \u201cKevin has 55% lower bookings than his peers\u201d. The hard part was the next line: why, and so what. The Sales Coach answers in order — a plain-language headline, the metrics that explain it, a trend, and a Take Action block with the root cause, a goal and coaching prompts.",
                       "Every number links back to the underlying metric, so a sceptical manager can check the work. The AI never hides behind a summary."],
             "figs": [{"src": "assets/work/atriumhq/sales-coach.webp", "cap": "Sales Coach — insight, evidence, trend, and the action block.", "half": True},
                      {"src": "assets/work/atriumhq/goals.webp", "cap": "Goals — weekly, monthly and quarterly targets, set in one view.", "half": True}]},
            {"label": "Website", "title": "The site and the app, finally the same company",
             "paras": ["We redesigned atriumhq.com for web and mobile. Product screens on the site are the real screens, built from the same components; animations show the product moving instead of describing it."],
             "figs": [{"src": "assets/work/atriumhq/landing-pages.webp", "cap": "The homepage on desktop, with a product section on mobile."}]},
            {"label": "Design system", "title": "Engineering stopped asking \u201cwhich blue\u201d",
             "paras": ["Product, marketing and engineering each had their own version of Atrium. We built one system — colour tokens, typography, components with variants and Auto Layout — and kept it current through a major rework."],
             "figs": [{"src": "assets/work/atriumhq/design-system-colors.webp", "cap": "Semantic tokens and the shade scales they come from.", "half": True},
                      {"src": "assets/work/atriumhq/design-system-dropdowns.webp", "cap": "Every state and size, documented on one page.", "half": True}]},
        ],
    },
    {
        "slug": "seated",
        # Living thumbnail: (image or .mp4/.webm, object-position). First frame = poster.
        "frames": [("assets/work/seated/interstitial-dark.webp", "center"), ("assets/work/seated/buy-1.webp", "top"), ("assets/work/seated/home-light.webp", "top"), ("assets/work/seated/reminder-dark.webp", "top")],
        "client": "Seated",
        "title": "Frictionless concert ticketing",
        "industry": "Music & entertainment",
        "tags": ["Consumer", "Design systems"],
        "year": "2020",
        "platform": "Responsive web, email",
        "services": "UX/UI, design system",
        "url": "https://www.seated.com",
        "summary": "A ticketing platform used by thousands of artists — Harry Styles, Billie Eilish, John Legend — and their fans. We took a new brand identity across every flow, in light and dark.",
        "cover": "assets/work/seated/interstitial-dark.webp", "pos": "center",
        "stats": [
            {"num": "~$650M", "text": "Reported ticket and merch sales for artists on the platform."},
            {"num": "2", "text": "Themes, light and dark, with rules for any artist artwork."},
            {"num": "6", "text": "Weeks from brand book to a complete product system."},
        ],
        "blocks": [
            {"label": "The brief", "title": "From brand book to product",
             "paras": ["UENO had given Seated a strong identity: a signature asymmetrical shape, bold typography, a fluid feel. Our job was to make it work across the actual product — presale pages fans hit from an artist's Instagram, the booking flow, the artist dashboard, and the emails that confirm it all."]},
            {"label": "Booking", "title": "Four questions, no friction",
             "paras": ["Presales are stressful: a password, a countdown, a rush. We rewrote the flow as four plain questions — How many tickets? Where would you like to sit? Who should receive them? Review & submit — one decision per screen, with the artist always in view."],
             "figs": [{"src": "assets/work/seated/buy-1.webp", "cap": "Step 1 — how many tickets.", "half": True},
                      {"src": "assets/work/seated/buy-2.webp", "cap": "Step 2 — where to sit, with best-available assignment.", "half": True},
                      {"src": "assets/work/seated/autobuy.webp", "cap": "AutoBuy turns the most anxious moment into an opt-in."}]},
            {"label": "Theming", "title": "Light and dark — with rules",
             "paras": ["Artists customise their pages, so every element had to work in a light and a dark theme, over any artwork. We wrote a flowchart of constraints — which colours can sit together, what happens when an accent is too close to the background — and designed every screen in both."],
             "figs": [{"src": "assets/work/seated/home-light.webp", "cap": "Light.", "half": True},
                      {"src": "assets/work/seated/reminder-dark.webp", "cap": "Dark.", "half": True}]},
            {"label": "Outcome", "title": "One system, both themes, handed off clean",
             "paras": ["A design system handed off in Zeplin let engineering build both themes from one source. Seated was later acquired by Sofar. By July 2023 the platform had reportedly helped artists generate nearly $650M in ticket and merch sales."],
             "figs": [{"src": "assets/work/seated/zeplin-design-system.webp", "cap": "The design system — components in both themes, ready for handoff."}]},
        ],
    },
    {
        "slug": "covid-apps",
        # Living thumbnail: (image or .mp4/.webm, object-position). First frame = poster.
        "frames": [("assets/work/covid-apps/covidwise-hero-dark.webp", "center 40%"), ("assets/work/covid-apps/slowcovidnc-onboarding.webp", "top"), ("assets/work/covid-apps/covidwise-exposures.webp", "center"), ("assets/work/covid-apps/slowcovidnc-hero-hand.webp", "center 35%")],
        "client": "SpringML",
        "name": "SlowCOVIDNC & COVIDWISE",
        "title": "Two states, one job: tell people they were exposed",
        "industry": "Health & public sector",
        "tags": ["Mobile", "Public sector"],
        "year": "2020",
        "platform": "iOS, Android",
        "services": "App design, flows, illustration",
        "url": "",
        "summary": "The first state COVID-19 exposure notification app in the US, for Virginia, and its sibling for North Carolina — designed so millions of people would trust a screen in the first thirty seconds.",
        "cover": "assets/work/covid-apps/covidwise-hero-dark.webp", "pos": "center 40%",
        "stats": [
            {"num": "1st", "text": "State exposure notification app in the US: COVIDWISE."},
            {"num": "300k+", "text": "COVIDWISE downloads in the first week."},
            {"num": "2.5M+", "text": "Virginians using COVIDWISE by January 2022, per the state."},
        ],
        "blocks": [
            {"label": "The brief", "title": "The design problem was trust, not features",
             "paras": ["In 2020 Apple and Google shipped a framework that let phones exchange anonymous Bluetooth tokens. States had to build apps on top of it — fast, under public scrutiny, for everyone from teenagers to retirees.",
                       "The technology was privacy-preserving by design, but nobody would turn it on unless they understood that."]},
            {"label": "SlowCOVIDNC", "title": "Explaining the invisible",
             "paras": ["The app does almost nothing visible, so onboarding does the explaining: a short story with two characters and custom illustrations for each step. Plain language, the state's teal, no virus graphics. When an exposure happens, the screen is calm and specific about the three things to do next."],
             "figs": [{"src": "assets/work/covid-apps/slowcovidnc-onboarding.webp", "cap": "Welcome, How it works, and the thank-you — each with its illustration."},
                      {"src": "assets/work/covid-apps/slowcovidnc-collage.webp", "cap": "Onboarding, exposures, and the positive-result flow."}]},
            {"label": "COVIDWISE", "title": "Same bones, Virginia's voice",
             "paras": ["Virginia's app shares the structure — Exposures, Notify Others, Virtual Agent — in the health department's purple, with a dark mode. Sharing a positive result starts with exactly what the phone will share, and what it won't."],
             "figs": [{"src": "assets/work/covid-apps/covidwise-exposures.webp", "cap": "The whole app in three screens.", "half": True},
                      {"src": "assets/work/covid-apps/covidwise-tested-positive.webp", "cap": "Tested positive? Same copy, same reassurance, light and dark.", "half": True}]},
            {"label": "Outcome", "title": "Two state health departments put their name on it",
             "paras": ["COVIDWISE launched first in the country, in August 2020, and SlowCOVIDNC followed that September. COVIDWISE was downloaded 300,000+ times in its first week, and by January 2022 the state counted more than 2.5 million Virginians using it. The system is anonymous by design, so we'll never know how many exposures were caught — which was the point."]},
        ],
    },
    {
        "slug": "nifty",
        # Living thumbnail: (image or .mp4/.webm, object-position). First frame = poster.
        "frames": [("assets/work/nifty/workloads.webp", "left top"), ("assets/work/nifty/tasks-kanban.webp", "left top"), ("assets/work/nifty/discussions.webp", "left top"), ("assets/work/nifty/projects-overview.webp", "left top")],
        "client": "Nifty",
        "title": "Chat, tasks and docs in one tool",
        "industry": "Productivity SaaS",
        "tags": ["B2B SaaS", "Mobile", "0→1", "Design systems"],
        "year": "2016 — 2022",
        "platform": "Web, iOS, Android, Mac",
        "services": "Research, product design, design system",
        "url": "https://niftypm.com",
        "summary": "An all-in-one project management platform for remote teams. Six years from MVP to a four-platform product used by tens of thousands of teams — praised in reviews for its UX.",
        "cover": "assets/work/nifty/workloads.webp", "pos": "left top",
        "stats": [
            {"num": "4", "text": "Platforms shipped from one design system."},
            {"num": "9", "text": "Modules designed from scratch, from roadmaps to time tracking."},
            {"num": "6", "text": "Years from first MVP to full platform."},
        ],
        "blocks": [
            {"label": "The idea", "title": "Stop losing context between three apps",
             "paras": ["In 2016, remote teams were juggling a chat tool, a task board and a docs app. Nifty's bet: put them in one place, and make that place feel as fast as any single-purpose tool. We designed the MVP, then stayed six years to grow it into a platform."]},
            {"label": "Research", "title": "Learning from the teams who'd switch",
             "paras": ["A UX questionnaire built into the product — company size, current tools, biggest headaches — plus follow-up interviews shaped the launch order: discussions and tasks first, docs, forms and reporting once teams were living in the tool. Mixpanel and A/B tests decided which patterns earned their place."],
             "figs": [{"src": "assets/work/nifty/discussions.webp", "cap": "Discussions — threads next to the work they're about.", "half": True},
                      {"src": "assets/work/nifty/tasks-kanban.webp", "cap": "Tasks — one of five views of the same work.", "half": True}]},
            {"label": "Product", "title": "One workspace, many views",
             "paras": ["Kanban, list, timeline, calendar and swimlane — the same tasks, regrouped for how each team thinks. Milestone roadmaps roll up into a projects overview; workloads show who's over capacity before it becomes a problem; forms turn submissions into tasks."],
             "figs": [{"src": "assets/work/nifty/projects-overview.webp", "cap": "Projects overview — milestones across every project."},
                      {"src": "assets/work/nifty/doc.webp", "cap": "Docs with collaboration and sharing.", "half": True},
                      {"src": "assets/work/nifty/forms-create.webp", "cap": "A form builder whose submissions become tasks.", "half": True}]},
            {"label": "Outcome", "title": "Tens of thousands of teams",
             "paras": ["Nifty launched on web, iOS, Android and Mac and was adopted by tens of thousands of remote teams worldwide — consistently praised in reviews for a clean UI and flawless UX. For a project management tool, that's the nicest thing anyone can say."]},
        ],
    },
    {
        "slug": "housinganywhere",
        "frames": [("assets/work/housinganywhere/hero-devices.webp", "center"), ("assets/work/housinganywhere/home.webp", "top"), ("assets/work/housinganywhere/calendar.webp", "top"), ("assets/work/housinganywhere/mobile.webp", "center")],
        "client": "HousingAnywhere",
        "title": "Rent a home before you land",
        "industry": "Proptech & hospitality",
        "tags": ["Marketplace", "Responsive web"],
        "year": "2019",
        "platform": "Desktop, tablet, mobile web",
        "services": "Marketing site, search and booking flow",
        "url": "https://housinganywhere.com",
        "summary": "A platform for mid- and long-term rentals. We helped refresh the marketing site and the way people search and book, working alongside their designers and developers on every screen size.",
        "cover": "assets/work/housinganywhere/hero-devices.webp", "pos": "center",
        "stats": [
            {"num": "8M+", "text": "People use HousingAnywhere to find a place or rent one out."},
            {"num": "60+", "text": "Countries on the platform."},
            {"num": "3", "text": "Screen sizes designed for every flow: desktop, tablet, mobile."},
        ],
        "blocks": [
            {"label": "The brief", "title": "One site, two sides of a lease",
             "paras": ["Tenants arrive wanting a room in a city they may never have seen. Landlords arrive wanting to know what it costs and whether they'll be paid. The site had to answer both without making either read the other's page."],
             "figs": [{"src": "assets/work/housinganywhere/home.webp", "cap": "Homepage — one question first: where are you going?"}]},
            {"label": "Search & booking", "title": "Search the way people think about a city",
             "paras": ["A student knows the university, not the neighbourhood. So one field takes either, and groups what it finds: cities, neighbourhoods, universities, transport. Recent searches wait for people coming back.",
                       "Dates come next, on a calendar made for stays of months. The button says how many homes match before you press it."],
             "figs": [{"src": "assets/work/housinganywhere/search.webp", "cap": "Search — results grouped by city, neighbourhood, university and transport.", "half": True},
                      {"src": "assets/work/housinganywhere/calendar.webp", "cap": "Dates — a range across two months, with the result count on the button.", "half": True},
                      {"src": "assets/work/housinganywhere/mobile.webp", "cap": "The same flow on a phone, from home to dates."}]},
            {"label": "Marketing site", "title": "Say the price out loud",
             "paras": ["Pricing got its own page with a switch between tenants and landlords, so each side sees its own fee and what it pays for. A separate page makes the case to landlords, step by step."],
             "figs": [{"src": "assets/work/housinganywhere/pricing.webp", "cap": "Pricing for tenants — the fee in one sentence, then what it covers.", "half": True},
                      {"src": "assets/work/housinganywhere/landlords.webp", "cap": "For landlords — why list here, one reason at a time.", "half": True}]},
        ],
    },
    {
        "slug": "soax",
        # Living thumbnail: (image or .mp4/.webm, object-position). First frame = poster.
        "frames": [("assets/work/soax/hero-laptop.webp", "center"), ("assets/work/soax/pricing.webp", "top"), ("assets/work/soax/podcast.webp", "top"), ("assets/work/soax/mobile-pages.webp", "center")],
        "client": "SOAX",
        "title": "Thirty pages, one calm system",
        "industry": "Data & developer tools",
        "tags": ["B2B SaaS", "Design systems"],
        "year": "2023 — 2024",
        "platform": "Responsive web",
        "services": "Web strategy, design system, UX/UI",
        "url": "https://soax.com",
        "summary": "We revamped the entire web presence of an award-winning data-collection platform: 30+ responsive pages on one design system. Years later, the designs are still live.",
        "cover": "assets/work/soax/hero-laptop.webp", "pos": "center",
        "stats": [
            {"num": "30+", "text": "Pages designed — home, products, pricing, use cases, resources."},
            {"num": "1", "text": "System for type, colour, layout and iconography."},
            {"num": "Still live", "text": "The best metric for a marketing site: nobody wanted to redo it."},
        ],
        "blocks": [
            {"label": "The brief", "title": "A technical product, two very different readers",
             "paras": ["Proxy networks are sold to an engineer comparing IP pools and APIs, and to a buyer who needs to know it's legal, reliable and trusted. SOAX's site had grown page by page and spoke to neither. The ask wasn't a new homepage — it was a system that could carry thirty pages, and the next thirty, without drifting."]},
            {"label": "Approach", "title": "System first, then assembly",
             "paras": ["A type scale that stays readable in long technical copy, a restrained palette with one gradient accent, a grid that works for a hero, a pricing table and a blog post alike, and an icon set for the product family. Every page after that was assembly, not invention — on desktop and mobile from day one."],
             "figs": [{"src": "assets/work/soax/mobile-pages.webp", "cap": "The homepage, a customer story and the plan picker, from the same components."},
                      {"src": "assets/work/soax/pricing.webp", "cap": "Pricing — four tiers, one highlighted, nothing hidden behind a slider.", "half": True},
                      {"src": "assets/work/soax/podcast.webp", "cap": "The podcast page, in the same visual language.", "half": True}]},
        ],
    },
    {
        "slug": "agenteur",
        # Living thumbnail: (image or .mp4/.webm, object-position). First frame = poster.
        "frames": [("assets/work/agenteur/hero-laptop.webp", "center"), ("assets/work/agenteur/candidate-score.webp", "top"), ("assets/work/agenteur/matching.webp", "top")],
        "client": "Agenteur",
        "title": "Hire top engineers, instantly",
        "industry": "HR tech & AI",
        "tags": ["AI", "0→1"],
        "year": "2023",
        "platform": "Web app, landing, email",
        "services": "Research, 0→1 product design",
        "url": "",
        "summary": "A zero-to-one MVP for a platform that matches companies with engineers using big data, psychology and neuroscience — from interviews to a shipped product in eight weeks.",
        "cover": "assets/work/agenteur/hero-laptop.webp", "pos": "center",
        "stats": [
            {"num": "8", "text": "Weeks from first interview to shipped MVP."},
            {"num": "3", "text": "Surfaces — site, product and email — on one system."},
            {"num": "1", "text": "Match score that people actually trusted."},
        ],
        "blocks": [
            {"label": "The brief", "title": "A model, a pitch, and no product",
             "paras": ["Agenteur wanted to replace the spreadsheet-and-recruiter grind with something closer to a dating app for engineering hires: a candidate pool scored by verified hard skills, soft skills and fit."],
             "points": ["\u201cShow me why this person matches, not just a number.\u201d",
                        "Pipelines live per role — switching should be instant.",
                        "Soft skills decide the hire, but no tool showed them believably."]},
            {"label": "Product", "title": "A score that explains itself",
             "paras": ["Sign-up shows the real product, not an illustration. The candidate list shows plain-language match quality; hovering the score opens a breakdown of which skills are verified and which are stated. Progressive disclosure did most of the work."],
             "figs": [{"src": "assets/work/agenteur/signup.webp", "cap": "Sign up with the product in view.", "half": True},
                      {"src": "assets/work/agenteur/matching.webp", "cap": "The role pipeline, with match chips and a score breakdown.", "half": True},
                      {"src": "assets/work/agenteur/candidate-score.webp", "cap": "Candidate profile — Agenteur Score, fit and verified skills."}]},
            {"label": "Outcome", "title": "A product to demo instead of a deck",
             "paras": ["The MVP shipped with landing pages, the web app and emails on one small system. The score card became the thing people pointed at in demos — proof that a model's output can be shown without a \u201ctrust us\u201d."]},
        ],
    },
    {
        "slug": "hirement",
        # Living thumbnail: (image or .mp4/.webm, object-position). First frame = poster.
        "frames": [("assets/work/hirement/loops.webp", "left top"), ("assets/work/hirement/edit-loop.webp", "top"), ("assets/work/hirement/candidate-interview.webp", "top"), ("assets/work/hirement/login.webp", "top")],
        "client": "Hirement",
        "title": "Interviews with a structure",
        "industry": "HR tech",
        "tags": ["B2B SaaS", "0→1"],
        "year": "2021",
        "platform": "Web app",
        "services": "Logo, design system, product UI",
        "url": "",
        "summary": "A platform for structured, customisable interview loops. Logo, a lightweight design system and the full product UI in ten weeks, working directly with the founder.",
        "cover": "assets/work/hirement/loops.webp", "pos": "left top",
        "stats": [
            {"num": "10", "text": "Weeks from a founder's idea to a buildable product."},
            {"num": "3", "text": "Deliverables: logo, design system, full product UI."},
            {"num": "1", "text": "Core object — the interview loop — everything hangs off."},
        ],
        "blocks": [
            {"label": "The brief", "title": "Most small companies interview by vibe",
             "paras": ["Four people meet a candidate, each asks what they feel like, and the decision happens in a Slack thread. Hirement wanted to give teams structure without turning hiring into an HR system: define the loop once, and let every interviewer show up prepared."]},
            {"label": "Product", "title": "Keep them talking to the candidate",
             "paras": ["A loop is defined in one dialog — rounds, interviewers, question mix. During the interview, the screen shows the question, suggested follow-ups, notes and a star rating, with the candidate card one click away."],
             "figs": [{"src": "assets/work/hirement/edit-loop.webp", "cap": "Edit interview loop — rounds, interviewers, question types.", "half": True},
                      {"src": "assets/work/hirement/candidate-interview.webp", "cap": "Interviewing — question, follow-ups, notes, rating.", "half": True}]},
            {"label": "Outcome", "title": "A company on day one",
             "paras": ["A mark, a calm system — one purple accent, lots of white space, a single type family — and every screen of the core flow, ready for development. A hiring tool that made the interview, not the admin, the main event."],
             "figs": [{"src": "assets/work/hirement/login.webp", "cap": "Onboarding — the mark, the accent, and a form that validates as you type."}]},
        ],
    },
]
