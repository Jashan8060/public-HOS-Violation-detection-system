# Safety Monitor Dashboard (Public Demo)

A comprehensive SaaS platform for monitoring fleet safety and HOS (Hours of Service) compliance. This repository demonstrates the frontend architecture and user interface of the application.

**Note:** The core backend logic (API, Rules Engine, Data Ingestion) is proprietary and has been excluded from this public repository. The frontend in this demo is configured to use **mock services** to demonstrate UI functionality without requiring a live backend.

## 🚀 Features Demonstrated

-   **Multi-Tenant Architecture**: Support for distinct organizations with data isolation.
-   **Modern Dashboard**: clean, responsive UI built with Next.js and Tailwind CSS.
-   **Role-Based Access Control**: Different views for Super Admins, Tenant Admins, and users.
-   **Compliance Visualization**: Interactive charts and logs for driver safety data.

## 🛠 Tech Stack

-   **Frontend**: Next.js 15, React 19, TailwindCSS, TypeScript
-   **State Management**: React Context, Hooks
-   **UI Components**: Radix UI, Lucide Icons, Sonner (Toast)
-   **Build Tooling**: Turborepo (implied structure)

## 📂 Project Structure

```
├── apps/
│   ├── web/            # Next.js Frontend (Included)
│   ├── api/            # Python/FastAPI Backend (Hidden)
│   ├── rules_engine/   # HOS Compliance Logic (Hidden)
│   └── ingestion/      # ELD Data Pipelines (Hidden)
├── packages/           # Shared TypeScript libraries
└── ...
```

## 📸 Screenshots

*(Add screenshots here)*

## 📦 Getting Started

1.  Clone the repository
2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:3000](http://localhost:3000)

## 📞 Contact & Demo

This project was built by **Jashandeep Singh**.

To see a live demo of the full system or discuss the implementation details of the backend architecture, please contact me at:

-   **Email**: [Singhjashandeep8060@gmail.com]
-   **LinkedIn**: [https://www.linkedin.com/in/jashandeep8060/]
-   **Portfolio**: [Your Portfolio URL]

---
*This repository is for demonstration purposes only.*
