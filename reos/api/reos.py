import frappe
from frappe.utils import now

@frappe.whitelist()
def assign_inventory(units, sales_person):
    if isinstance(units, str):
        import json
        units = json.loads(units)

    for unit in units:
        existing = frappe.db.exists("Inventory Assignment", {
            "inventory_unit": unit,
            "sales_person": sales_person
        })

        if not existing:
            doc = frappe.get_doc({
                "doctype": "Inventory Assignment",
                "inventory_unit": unit,
                "sales_person": sales_person,
                "assigned_by": frappe.session.user,
                "assigned_on": now()
            })
            doc.insert(ignore_permissions=True)

    return "Assigned Successfully"


@frappe.whitelist()
def get_my_units():
    sales_person = frappe.db.get_value(
        "Sales Person",
        {"user": frappe.session.user},
        "name"
    )

    if not sales_person:
        return []

    units = frappe.get_all(
        "Inventory Assignment",
        filters={"sales_person": sales_person},
        fields=["inventory_unit"]
    )

    return [u.inventory_unit for u in units]


@frappe.whitelist()
def create_interaction(customer, unit, status, notes=None):

    sales_person = frappe.db.get_value(
        "Sales Person",
        {"user": frappe.session.user},
        "name"
    )

    if not sales_person:
        frappe.throw("Sales Person not linked with this user")

    doc = frappe.get_doc({
        "doctype": "Unit Interaction",
        "customer": customer,
        "inventory_unit": unit,
        "sales_person": sales_person,
        "status": status,
        "notes": notes,
        "interaction_date": now()
    })

    doc.insert(ignore_permissions=True)

    return "Interaction Saved"