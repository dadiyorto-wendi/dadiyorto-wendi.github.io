from datetime import datetime

import toml  # type: ignore
from jinja2 import Environment, FileSystemLoader  # type: ignore


class Portfolio:
    def __init__(self):
        self.about_toml = "config/about.toml"
        self.social_toml = "config/social.toml"
        self.doing_toml = "config/doing.toml"
        self.softskills_toml = "config/softskills.toml"
        self.technologies_toml = "config/technologies.toml"
        self.resume_toml = "config/resume.toml"
        self.projects_toml = "config/projects.toml"
        self.publications_toml = "config/publications.toml"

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
        return self.load_toml_file(self.doing_toml)["doing"]

    def softskills(self):
        return self.load_toml_file(self.softskills_toml)

    def technologies(self):
        data = self.load_toml_file(self.technologies_toml)
        return data

    def resume(self):
        data = self.load_toml_file(self.resume_toml)
        # each language names a level on the proficiency scale; its dots show that level's place on the scale
        scale = data["languages"]["scale"]
        for language in data["language"]:
            if language["proficiency"] not in scale:
                raise ValueError(f"Unknown proficiency '{language['proficiency']}' for {language['title']}")
            language["level"] = scale.index(language["proficiency"]) + 1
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

    def publications(self):
        return self.with_topic_counts(self.load_toml_file(self.publications_toml), "publication")


if __name__ == "__main__":
    portfolio = Portfolio()
    about = portfolio.about()
    doing = portfolio.doing()
    social = portfolio.social()
    softskills = portfolio.softskills()
    technologies = portfolio.technologies()
    resume = portfolio.resume()
    projects = portfolio.projects()
    publications = portfolio.publications()

    env = Environment(loader=FileSystemLoader("src/jinja"))
    env.filters["format_date"] = portfolio.format_date

    template = env.get_template("index.jinja")

    html_render = template.render(
        about=about,
        social=social,
        doing=doing,
        softskills=softskills,
        technologies=technologies,
        resume=resume,
        projects=projects,
        publications=publications,
    )

    portfolio.write_file("index.html", html_render)
