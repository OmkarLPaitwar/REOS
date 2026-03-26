frappe.ui.form.on('Inventory Unit', {
    refresh: function(frm) {

        frm.add_custom_button('Align Customer', function() {
            open_align_customer(frm);
        });
    }
});
function open_align_customer(frm) {

    let d = new frappe.ui.Dialog({
        title: 'Align Customer',
        fields: [
            {
                label: 'Customer',
                fieldname: 'customer',
                fieldtype: 'Link',
                options: 'Customer',
                reqd: 1
            }
        ],
        primary_action_label: 'Proceed',
        primary_action(values) {

            // 🔥 Open Customer Form
            frappe.set_route('Form', 'Customer', values.customer);

            d.hide();
        }
    });

    d.show();
}