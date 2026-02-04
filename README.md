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

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/ac0ed501-46ac-4fce-97e6-3f1053de6234" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/44235a4e-74d2-4934-bbea-9ff1f4b750a8" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/644c00e9-bbbd-4950-a839-afd628529ab3" />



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
  

---
*This repository is for demonstration purposes only.*
