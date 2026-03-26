import frappe


@frappe.whitelist()
def get_dashboard_data():

    # 🔹 Inventory Data (Full with joins)
    inventory = frappe.db.sql("""
        SELECT 
            iu.name,
            iu.unit_number,
            iu.status,
            iu.final_price,
            iu.facing,
            iu.view_type,
            iu.carpet_area,

            p.project_name,
            t.tower_name,
            f.floor_number,
            ut.configuration

        FROM `tabInventory Unit` iu

        LEFT JOIN `tabProject` p ON iu.project = p.name
        LEFT JOIN `tabTower` t ON iu.tower = t.name
        LEFT JOIN `tabFloor` f ON iu.floor = f.name
        LEFT JOIN `tabUnit Type` ut ON iu.unit_type = ut.name
    """, as_dict=1)

    # 🔹 Get all customers
    customers_raw = frappe.get_all("Customer",
        fields=["name", "customer_name"]
    )

    leads = []
    customer_map = {}

    for cust in customers_raw:

        doc = frappe.get_doc("Customer", cust.name)

        # ✅ SAFE ACCESS (IMPORTANT)
        interests = doc.get("custom_customer_interests") or []

        for row in interests:

            if not row.inventory_unit:
                continue

            # 🔹 Leads (multiple entries)
            leads.append({
                "customer_name": cust.customer_name,
                "status": row.status,
                "unit": row.inventory_unit
            })

            # 🔹 Customers (grouped)
            if cust.customer_name not in customer_map:
                customer_map[cust.customer_name] = set()

            customer_map[cust.customer_name].add(row.inventory_unit)

    # 🔹 Convert grouped customers
    customers = []
    for name, units in customer_map.items():
        customers.append({
            "customer_name": name,
            "units": list(units)
        })

    return {
        "inventory": inventory,
        "leads": leads,
        "customers": customers
    }


@frappe.whitelist()
def add_customer_interest(customer, unit, status, notes):

    doc = frappe.get_doc("Customer", customer)

    # ✅ CORRECT FIELDNAME
    doc.append("custom_customer_interests", {
        "inventory_unit": unit,
        "status": status,
        "notes": notes
    })

    doc.save()