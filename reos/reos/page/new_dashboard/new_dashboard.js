frappe.pages['new-dashboard'].on_page_load = function(wrapper) {

    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: 'REOS Dashboard',
        single_column: true
    });

    add_buttons(page);

    // ✅ ADD THIS UI STRUCTURE
    $(page.body).html(`
    <div style="margin: 0 10px;">

        <div id="inventory-section"></div>

        <hr>

        <div class="row">
            <div class="col-md-6">
                <h3>Leads</h3>
                <div id="lead-list"></div>
            </div>

            <div class="col-md-6">
                <h3>Customers</h3>
                <div id="customer-list"></div>
            </div>
        </div>

    </div>
	`);

    load_data(page);

	$(document).on("click", ".lead-card", function() {
    let name = $(this).data("name");
    frappe.set_route("Form", "Customer", name);	
	});

	$(document).on("click", ".customer-card", function() {
    let name = $(this).data("name");
    frappe.set_route("Form", "Customer", name);
	});
};

// ---------------- BUTTONS ----------------

function add_buttons(page) {

    page.add_inner_button('Assign Customer', () => {
        open_assign_customer_dialog();
    });

    page.add_inner_button('Assign Salesperson', () => {
        open_assign_salesperson_dialog();
    });
}

// ---------------- LOAD DATA ----------------

function load_data(page) {

    frappe.call({
        method: "reos.reos.page.new_dashboard.new_dashboard.get_dashboard_data",
        callback: function(r) {

            let data = r.message;

            render_inventory(page, data.inventory);
            render_leads(data.leads);
            render_customers(data.customers);
        }
    });
}

// ---------------- INVENTORY ----------------

function render_inventory(page, inventory) {

    let html = `<h3>Inventory Units</h3>
                <div class="inventory-grid">`;

    inventory.forEach(unit => {

        let status_class = get_status_class(unit.status);

        html += `
		<style>.inventory-grid {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
			gap: 15px;
		}

		.unit-card {
			background: linear-gradient(135deg, #ffffff, #eef2f7);
			padding: 18px;
			border-radius: 14px;
			box-shadow: 0 6px 18px rgba(0,0,0,0.1);
			transition: 0.3s;
			cursor: pointer;
		}

		.unit-card:hover {
			transform: translateY(-5px);
		}

		.status {
			padding: 4px 10px;
			border-radius: 8px;
			font-size: 12px;
		}

		.green { background: #d4edda; color: green; }
		.orange { background: #fff3cd; color: #856404; }
		.red { background: #f8d7da; color: red; }

		.scroll-row {
			display: flex;
			overflow-x: auto;
			gap: 10px;
		}

		.mini-card {
			min-width: 180px;
			background: white;
			padding: 12px;
			border-radius: 10px;
			box-shadow: 0 3px 10px rgba(0,0,0,0.1);
		}</style>
            <div class="unit-card"
                 onclick="frappe.set_route('Form','Inventory Unit','${unit.name}')">

                <h4>${unit.unit_number} (${unit.configuration || ''})</h4>

                <p><b>${unit.project_name || ''}</b></p>

                <p>${unit.tower_name || ''} | Floor ${unit.floor_number || ''}</p>

                <p>${unit.facing || ''} | ${unit.view_type || ''}</p>

                <p>Area: ${unit.carpet_area || 0} sqft</p>

                <span class="status ${status_class}">
                    ${unit.status}
                </span>

                <h3>₹${unit.final_price || 0}</h3>
            </div>
        `;
    });

    html += `</div>`;

    $("#inventory-section").html(html);
}

// ---------------- LEADS ----------------

function render_leads(leads){

    let html = `
        <style>
        .lead-card {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 12px;
            border-radius: 8px;
            margin-bottom: 6px;
            background: #f8f9fa;
            transition: 0.2s;
        }

        .lead-card:hover {
            background: #eef2f7;
        }

        .lead-name {
            font-weight: 600;
        }

        .lead-info {
            font-size: 12px;
            color: gray;
        }

        .lead-status {
            font-size: 12px;
            padding: 3px 8px;
            border-radius: 8px;
            background: #e2e6ea;
        }
        </style>
    `;

    if (!leads || !leads.length) {
        html += "<p>No Leads Found</p>";
    }

    leads.forEach(l => {

        // 🔥 SAFE HANDLING (NO BREAK)
        let name = l.customer_name || l.lead_name || "No Name";
        let unit = l.unit || "";
        let status = l.status || "";

        html += `
            <div class="lead-card"
                 style="cursor:pointer;"
                 data-name="${l.name || name}">

                <div>
                    <div class="lead-name">${name}</div>
                    <div class="lead-info">
                        ${unit ? "Unit: " + unit : ""}
                    </div>
                </div>

                <div class="lead-status">
                    ${status || "N/A"}
                </div>

            </div>
        `;
    });

    $("#lead-list").html(html);
}

function get_status_class_lead(status){

    if (!status) return "";

    status = status.toLowerCase();

    if (status.includes("hot")) return "status-hot";
    if (status.includes("warm")) return "status-warm";
    if (status.includes("cold")) return "status-cold";

    return "";
}

// ---------------- CUSTOMERS ----------------

function render_customers(customers){

    let html = `
        <style>
        .customer-card {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 12px;
            border-radius: 8px;
            margin-bottom: 6px;
            background: #f8f9fa;
            transition: 0.2s;
        }

        .customer-card:hover {
            background: #eef2f7;
        }

        .customer-name {
            font-weight: 600;
        }

        .customer-units {
            font-size: 12px;
            color: gray;
        }
        </style>
    `;

    if (!customers || !customers.length) {
        html += "<p>No Customers Found</p>";
    }

    customers.forEach(c => {

        // 🔥 KEEP YOUR ORIGINAL LOGIC SAFE
        let units_text = "";

        if (c.units && Array.isArray(c.units)) {
            units_text = c.units.join(", ");
        }

        html += `
            <div class="customer-card"
                 style="cursor:pointer;"
                 data-name="${c.name || c.customer_name}">

                <div class="customer-name">
                    ${c.customer_name}
                </div>

                <div class="customer-units">
                    ${units_text || "No Units"}
                </div>

            </div>
        `;
    });

    $("#customer-list").html(html);
}

// ---------------- STATUS COLOR ----------------

function get_status_class(status) {

    if (status === "Available") return "green";
    if (status === "Blocked") return "orange";
    if (status === "Booked") return "red";

    return "";
}

function get_status_color(status){

    if(status === "Hot") return "danger";
    if(status === "Warm") return "warning";
    if(status === "Cold") return "secondary";

    return "light";
}

// ---------------- DIALOGS ----------------

function open_assign_customer_dialog() {

    let d = new frappe.ui.Dialog({
        title: 'Assign Customer',
        fields: [
            { fieldname: 'unit', fieldtype: 'Link', options: 'Inventory Unit', label: 'Unit' },
            { fieldname: 'customer', fieldtype: 'Link', options: 'Customer', label: 'Customer' }
        ],
        primary_action(values) {

            frappe.msgprint("Customer Assigned to " + values.unit);
            d.hide();
        }
    });

    d.show();
}

function open_assign_salesperson_dialog() {

    let d = new frappe.ui.Dialog({
        title: 'Assign Salesperson',
        fields: [
            { fieldname: 'unit', fieldtype: 'Link', options: 'Inventory Unit', label: 'Unit' },
            { fieldname: 'salesperson', fieldtype: 'Link', options: 'User', label: 'Salesperson' }
        ],
        primary_action(values) {

            frappe.msgprint("Salesperson Assigned");
            d.hide();
        }
    });

    d.show();
}

