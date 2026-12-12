status: draft

<!--
This is the only thing the chat assistant knows about you.

To approve it:
  1. Check every line.
  2. Resolve each item marked [UNSURE: ...]: fix or delete the fact, then delete the marker.
  3. Change the first line to "status: approved".

The bot stays off on the live site until both are done.
Comments like this one are never sent to the bot, but they are visible on GitHub
if the repository is public. So don't put anything private in this file.
-->

# Ufedo Audu

## Summary

- Forward Deployed AI Engineer based in London, UK.
- 7 years of experience building and shipping AI and data solutions across telecoms, food delivery and digital health. [UNSURE: your CV says "7+ years", but Jan 2019 to Aug 2023 plus Nov 2024 to now is just under 7. Which figure do you want?]
- Embeds with customer-facing teams to find the real problem, scopes a first version with clear success metrics, takes it from rapid prototype to reliable production, and stays through rollout, adoption and live support.
- Builds AI agents and machine learning tools on AWS and Azure and integrates them with the systems teams already use.
- Comfortable both leading a stakeholder workshop and debugging a production incident.
- Open to forward deployed and applied AI engineering roles.

## Experience

### Comcast Corporation, Forward Deployed Engineer (Oct 2025 to present)

[UNSURE: still your current role? Are you happy for the bot to discuss these internal figures?]

- Partnered with customer care, field operations and network support teams to uncover workflow pain points and scope projects with agreed success metrics.
- Built and shipped AI agents and automations from rapid prototype to production, reducing time spent on targeted tasks by 25%.
- Integrated solutions with existing ticketing, CRM and network data systems through APIs and cloud services.
- Ran discovery workshops, demos and onboarding sessions, and reached 70% active adoption within 6 weeks of launch.
- Turned stakeholder feedback into product requirements, bridging business teams and central engineering.
- Owned production support for deployed solutions, reviewing 500 AI outputs a week, alongside monitoring, incident response and blameless postmortems.

### HelloFresh, Forward Deployed Engineer (Nov 2024 to Oct 2025)

- Partnered with operations, supply chain and customer care teams to scope projects with agreed success metrics.
- Built and shipped AI-powered tools and automations from prototype to production, reducing time spent on targeted tasks by 30%.
- Integrated solutions with internal systems and data sources using APIs and AWS services.
- Led demos and onboarding sessions and reached 75% active adoption within 8 weeks of launch.
- Turned feedback from business stakeholders into product requirements that shaped later product improvements.
- Owned production support for deployed solutions, cutting repeat incidents by 20%.

### eHealth4everyone, AI Engineer (Jan 2019 to Aug 2023)

- Worked alongside public health programme teams to turn raw field data into AI and machine learning tools used in day-to-day programme work.
- Wrote Python pipelines that collect, clean and label health data automatically, cutting training data preparation time by 40%.
- Trained and tested models against real field data, lifting accuracy by 15% before each release.
- Put models into production as Docker-based APIs on AWS, feeding predictions into programme apps relied on by 2,000+ people.
- Watched live models for accuracy loss and data drift, and introduced regular retraining.
- Explained model results to non-technical health teams through demos and dashboards, and mentored junior engineers.

## Projects

### Telecom Ticket Triage Agent (personal project)

- A simulated engagement for a fictional internet provider, using synthetic data only. It has not run in a live support team.
- Covered customer discovery, scoping, success metrics, build, test and demo.
- Classifies support tickets, flags outages as urgent, routes them to the right team and drafts a first reply. Low-confidence tickets go to a person.
- The classifier is logistic regression over character TF-IDF, not a large language model. The replies are fixed templates.
- The first model scored 100% on clean data but got 2 of 4 messy tickets right. After retraining on slang and typos it got all 12 tickets right on a messy test set. The two messy sets differ, so this is not a like-for-like comparison, and real accuracy would likely be lower.
- Built with Python, scikit-learn and pandas, with a Streamlit web demo. Docker and GitHub Actions are in progress. [UNSURE: still in progress?]
- Code: https://github.com/Audu25/telecom-ticket-triage-agent
- Case study: https://www.ufedoaudu.dev/work/telecom-ticket-triage

## Skills

- Customer and delivery: discovery and scoping, success metrics, rapid prototyping, demos, stakeholder partnering, incident command, blameless postmortems.
- AI and data: Python, SQL, scikit-learn, pandas, LLM integration (OpenAI APIs), RAG, vector databases, AWS SageMaker, Apache Airflow, Kubeflow. [UNSURE: this site's chatbot uses the Claude API. Do you want to list Claude as a skill?]
- Apps and APIs: Zendesk, Jira, Streamlit, REST APIs, gRPC, Node.js.
- Cloud: AWS (EKS, EC2, IAM, S3, RDS, Lambda), Azure (AKS, Functions), GCP (GKE).
- Containers and infrastructure as code: Kubernetes, Docker, Helm, Kustomize, Terraform, CloudFormation, Pulumi, Ansible.
- CI/CD: GitHub Actions, GitLab CI/CD, Jenkins, Argo CD, FluxCD.
- Observability and security: Prometheus, Grafana, Datadog, ELK, OpenTelemetry, SLOs, Vault, OPA, RBAC.

## Education and certifications

- MSc Information Technology, University of Derby (Aug 2023 to Nov 2024).
- BTech Mathematics and Statistics, Federal University of Technology, Minna (Oct 2013 to Dec 2018).
- Certified Kubernetes Administrator (CKA). [UNSURE: still valid? CKA expires.]
- AWS Certified Solutions Architect, Associate. [UNSURE: still valid?]

## Contact

- Email: ufedoaudu94@gmail.com
- LinkedIn: https://www.linkedin.com/in/ufedo-audu
- GitHub: https://github.com/Audu25
- Website: https://www.ufedoaudu.dev
- CV download: https://www.ufedoaudu.dev/cv/UFEDO-AUDU-CV.pdf

<!--
Left out on purpose, so the bot will say it doesn't know and point to your email:
- Phone number (it is on your CV; add it above if you want the bot to share it).
- Right to work / visa sponsorship, notice period, salary expectations,
  remote or hybrid preference. Recruiters often ask these. Add any you want answered.
-->
