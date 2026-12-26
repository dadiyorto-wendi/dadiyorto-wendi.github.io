import os
import re
from datetime import datetime

import toml  # type: ignore
from jinja2 import Environment, FileSystemLoader  # type: ignore


class Portfolio:
    def __init__(self):
        self.about_toml = "config/about.toml"
        self.social_toml = "config/social.toml"
        self.doing_toml = "config/doing.toml"
        self.softskills_toml = "config/softskills.toml"
        self.resume_toml = "config/resume.toml"
        self.projects_toml = "config/projects.toml"
        self.publications_toml = "config/publications.toml"
        self.legal_toml = "config/legal.toml"

    def read_file(self, file_path):
        with open(file_path, "r", encoding="utf-8") as file:
            content = file.read()
        return content

    def write_file(self, file_path, content):
        with open(file_path, "w", encoding="utf-8") as file:
            file.write(content)

    def load_toml_file(self, file_path):
        with open(file_path, "r", encoding="utf-8") as file:
            content = file.read()
            data = toml.loads(content)
        return data

    def format_date(self, date: str):
        date_object = datetime.strptime(date, "%Y-%m-%d")
        formatted_date = date_object.strftime("%b %d, %Y")
        return formatted_date

    def about(self):
        about_data = self.load_toml_file(self.about_toml)
        # Ensure there is a roles key and it contains a list, otherwise set a default list
        if 'roles' not in about_data or not isinstance(about_data['roles'], list):
            about_data['roles'] = ['Default Role']
        return about_data


    def social(self):
        return self.load_toml_file(self.social_toml)

    def doing(self):
        """Highlights on the About page: each opens the details of a Portfolio project, so the two always match."""
        projects = {project["title"]: project for project in self.projects()["project"]}
        highlights = self.load_toml_file(self.doing_toml)["doing"]
        for highlight in highlights:
            if highlight["project"] not in projects:
                raise ValueError(f"Highlight '{highlight['title']}' names an unknown project: '{highlight['project']}'")
            highlight["details"] = projects[highlight["project"]]
        return highlights

    def softskills(self):
        return self.load_toml_file(self.softskills_toml)

    def resume(self):
        data = self.load_toml_file(self.resume_toml)
        for language in data["language"]:
            if language["level"] not in range(1, 6):
                raise ValueError(f"Language level must be 1 to 5, got {language['level']} for {language['title']}")
        return data

    def with_topic_counts(self, data, kind):
        """Check that every item uses topics defined in the file, and count the items under each topic for the filter buttons."""
        known = {topic["name"] for topic in data["topic"]}
        for item in data[kind]:
            unknown = set(item["topics"]) - known
            if unknown:
                raise ValueError(f"Unknown topic {unknown} in {kind} '{item['title']}'")
        for topic in data["topic"]:
            topic["count"] = sum(topic["name"] in item["topics"] for item in data[kind])
        return data

    def projects(self):
        return self.with_topic_counts(self.load_toml_file(self.projects_toml), "project")

    def legal(self):
        return self.load_toml_file(self.legal_toml)

    def publications(self):
        return self.with_topic_counts(self.load_toml_file(self.publications_toml), "publication")


# ionicons are served from this website, so every icon a page names must be in this folder
ICON_FOLDER = "src/vendor/ionicons/svg"


def check_icons(pages):
    names = set()
    for html in pages:
        names.update(re.findall(r'<ion-icon[^>]*\bname="([^"]+)"', html))
    missing = sorted(name for name in names if not os.path.exists(f"{ICON_FOLDER}/{name}.svg"))
    if missing:
        raise ValueError(f"Icons missing from {ICON_FOLDER}: {missing}. "
                         "Copy them from the svg folder of the ionicons 5.5.2 package (dist/ionicons/svg).")


if __name__ == "__main__":
    portfolio = Portfolio()
    about = portfolio.about()
    doing = portfolio.doing()
    social = portfolio.social()
    softskills = portfolio.softskills()
    resume = portfolio.resume()
    projects = portfolio.projects()
    publications = portfolio.publications()
    legal = portfolio.legal()
    # the Impressum needs a postal address, so it is built and linked only once one is filled in
    legal["impressum"] = bool(legal["address"])

    env = Environment(loader=FileSystemLoader("src/jinja"))
    env.filters["format_date"] = portfolio.format_date

    pages = {
        "index.html": env.get_template("index.jinja").render(
            about=about,
            social=social,
            doing=doing,
            softskills=softskills,
            resume=resume,
            projects=projects,
            publications=publications,
            legal=legal,
        )
    }

    for page in ["privacy", "impressum"] if legal["impressum"] else ["privacy"]:
        pages[f"{page}.html"] = env.get_template("legal.jinja").render(page=page, about=about, legal=legal)
    if not legal["impressum"]:
        print("Impressum not built: add your postal address in config/legal.toml to add it")

    check_icons(pages.values())

    for path, html in pages.items():
        portfolio.write_file(path, html)
