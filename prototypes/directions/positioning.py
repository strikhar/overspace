"""How the bigger projects are presented in the prototypes. Overrides scripts/content.py
in the preview only. Every figure has a public source, checked 2026-12-23."""

BIG = {
    # First: https://www.nbcnews.com/tech/tech-news/virginia-launches-first-us-app-using-apple-google-coronavirus-notifica-rcna68
    # 2.5M (app and iPhone Express together): Virginia Department of Health, https://www.vdh.virginia.gov/?p=4905
    # North Carolina was not second: Alabama, North Dakota, Wyoming and Nevada launched between the two.
    "covid-apps": {
        "client": "COVIDWISE & SlowCOVIDNC",
        "claim": "The first official COVID exposure app in the US",
        "tile": "COVID apps for Virginia and North Carolina",  # the page's headline already has the claim
        "note": "More than 2.5 million Virginians were using COVIDWISE by January 2022.",
    },
    # Fans, artists: https://www.seated.com/ and https://www.seated.com/blog/we-just-bought-back-seated
    # The $650M figure is Sofar's, for its Concert Listings tool. The article doesn't tie it to Seated, so it isn't used:
    # https://www.musicbusinessworldwide.com/sofar-claims-that-artists-have-generated-nearly-650m-in-ticket-and-merch-sales-via-its-self-serve-listings-tool-since-the-pandemic
    "seated": {
        "claim": "Concert presales for Harry Styles, Billie Eilish and thousands more",
        "note": "Seated now counts more than 30 million fans.",
        "stats": [("30M+", "Fans on Seated today, by its own count."),
                  ("1,000s", "Of artists use it, including Harry Styles, Billie Eilish and John Legend."),
                  ("6", "Weeks from brand book to a complete product system.")],
        "paras": {"One system for both themes": ["A design system handed off in Zeplin let engineering build both themes from one source. Sofar Sounds bought Seated in 2021, and its founders bought it back in 2025."]},
    },
    # Teams, G2 rating: https://niftypm.com/
    "nifty": {
        "claim": "Nifty, from the first version to 20,000 teams",
        "note": "We stayed for six years and four platforms. It’s rated 4.7 out of 5 on G2.",
        "stats": [("20,000+", "Teams have used Nifty since 2018."), ("4.7", "Out of 5 on G2."),
                  ("4", "Platforms from one design system: web, iOS, Android and Mac.")],
    },
    # Funding: https://techcrunch.com/2022/01/26/atrium-grabs-fresh-capital-to-help-sales-teams-meet-their-quota
    "atriumhq": {"claim": "Sales coaching for teams at Figma and LaunchDarkly", "note": "Atrium has raised $33 million."},
    # Visitors, cities: https://housinganywhere.com/about
    "housinganywhere": {
        "claim": "Where 18 million people a year look for a home",
        "note": "HousingAnywhere lists rentals in more than 150 cities.",
        "stats": [("18M+", "People search for a home on HousingAnywhere each year."), ("150+", "Cities with homes to rent."),
                  ("3", "Screen sizes designed for every flow: desktop, tablet, mobile.")],
    },
    # Customers: https://www.giftly.com/trust/is-giftly-legit
    "giftly": {"claim": "A gift card more than a million people have used", "note": "One identity and one system for every page and email."},
    # Customers: https://soax.com/about
    "soax": {"claim": "Thirty pages for a company with 10,000 customers", "note": "SOAX still uses the designs."},
}
# the first three are shown larger
ORDER = ["covid-apps", "seated", "nifty", "atriumhq", "housinganywhere", "giftly", "soax"]
