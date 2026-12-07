# KitchenFlow

KitchenFlow is a responsive restaurant kitchen management prototype for handling orders, kitchen workflow, menu planning, inventory, suppliers, wastage, and reporting.

The application is built with HTML, CSS, and vanilla JavaScript. It runs entirely in the browser and stores demo data in `localStorage`.

## Features

- Dashboard with daily sales, order counts, low-stock alerts, and recent activity
- Order creation and status management
- Kitchen display with preparation stages
- Menu management, availability controls, and recipe ingredients
- Ingredient inventory and purchase tracking
- Supplier management and purchase history
- Wastage recording and cost reporting
- Sales and consumption reports
- Role-based access for five demo account types
- Responsive desktop and mobile layouts
- Local data reset and demo-account login controls

## Demo Accounts

| Role | Username | Password | Available sections |
| --- | --- | --- | --- |
| Administrator | `admin` | `admin123` | All sections |
| Waiter | `waiter` | `waiter123` | Dashboard, orders, kitchen, and settings |
| Chef | `chef` | `chef123` | Dashboard, kitchen, inventory, and settings |
| Head Chef | `headchef` | `headchef123` | Dashboard, orders, kitchen, menu, inventory, wastage, reports, and settings |
| Inventory Manager | `inventory` | `inventory123` | Dashboard, menu, inventory, suppliers, wastage, reports, and settings |

## Project Structure

```text
.
|-- index.html
|-- script.js
|-- style.css
|-- images/
|-- documentation/
|   |-- screenshots/
|   |-- diagrams/
|   |-- KitchenFlow-Project-Report.pdf
|   `-- KitchenFlow-Project-Report.docx
`-- README.md
```

## Run the Project

### Option 1: Open directly

Open `index.html` in a modern browser.

### Option 2: Use a local server

From the project directory, run:

```bash
python -m http.server 5500
```

Then visit:

```text
http://localhost:5500
```

VS Code users can also install the Live Server extension and open `index.html` with **Open with Live Server**.

## Data Storage

KitchenFlow uses the browser's `localStorage`:

- `kitchenflow_data_v1` stores application data.
- `kitchenflow_session_v1` stores the active login session.

Use **Settings > Reset Demo Data** to restore the original sample data.

## Screenshots

Screenshots and system diagrams are available in [documentation/screenshots](documentation/screenshots) and [documentation/diagrams](documentation/diagrams).

The complete project report is available in PDF and Word formats:

- [KitchenFlow Project Report (PDF)](documentation/KitchenFlow-Project-Report.pdf)
- [KitchenFlow Project Report (DOCX)](documentation/KitchenFlow-Project-Report.docx)

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Browser `localStorage`
- SVG icons and dish images

## Note

This is a frontend college mini-project prototype. Authentication is for demonstration only and is not production-grade security.
