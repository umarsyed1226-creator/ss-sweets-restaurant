/**
 * Google Apps Script Web App for SS Sweets Orders
 * Spreadsheet ID: 1zcuQzRSoRKCcnUX4q-ASnFqGlVn9-Y2mxcxk7cCIEkE
 *
 * Deployment steps (one-time):
 * 1. Open https://docs.google.com/spreadsheets/d/1zcuQzRSoRKCcnUX4q-ASnFqGlVn9-Y2mxcxk7cCIEkE/edit
 * 2. Go to Extensions -> Apps Script
 * 3. Paste this entire file into Code.gs and Save
 * 4. Click Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me (umarsyed1226@gmail.com)
 *    - Who has access: Anyone
 * 5. Copy the Web App URL and paste it in the SS Sweets Admin Deck (or VITE_GOOGLE_SHEETS_WEBAPP_URL)
 */

const SHEET_NAME = 'Orders';

function getOrdersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      'Order ID',
      'Date',
      'Customer Name',
      'Email',
      'Phone',
      'Delivery Method',
      'Address',
      'Items',
      'Total (INR)',
      'Payment Method',
      'Status'
    ]);
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const sheet = getOrdersSheet();
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return jsonResponse({ status: 'ok', orders: [] });
    }

    const emailFilter = e && e.parameter && e.parameter.email
      ? String(e.parameter.email).trim().toLowerCase()
      : '';

    const orders = [];
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const orderId = String(row[0] || '').trim();
      if (!orderId) continue;

      const rowEmail = String(row[3] || '').trim().toLowerCase();
      if (emailFilter && rowEmail !== emailFilter) continue;

      orders.push({
        id: orderId,
        createdAt: row[1] ? String(row[1]) : '',
        customerName: String(row[2] || ''),
        customerEmail: String(row[3] || ''),
        customerPhone: String(row[4] || ''),
        deliveryMethod: String(row[5] || 'delivery'),
        address: String(row[6] || ''),
        itemsSummary: String(row[7] || ''),
        total: Number(row[8] || 0),
        paymentMethod: String(row[9] || 'upi'),
        status: String(row[10] || 'pending').trim().toLowerCase()
      });
    }

    return jsonResponse({ status: 'ok', orders: orders });
  } catch (err) {
    return jsonResponse({ status: 'error', message: String(err) });
  }
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const sheet = getOrdersSheet();
    const action = body.action || 'create';

    if (action === 'create' && body.order) {
      const order = body.order;
      const orderId = String(order.id || '').trim();
      const values = sheet.getDataRange().getValues();

      // Check if order already exists to avoid duplicates
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][0] || '').trim() === orderId) {
          sheet.getRange(i + 1, 11).setValue(order.status || 'pending');
          return jsonResponse({ status: 'ok', updated: true, orderId: orderId });
        }
      }

      const itemsSummary = Array.isArray(order.items)
        ? order.items.map(function (item) {
            const name = item.menuItem && item.menuItem.name ? item.menuItem.name : 'Item';
            const weight = item.selectedWeight ? ' (' + item.selectedWeight + ')' : '';
            return name + weight + ' x' + (item.quantity || 1);
          }).join(', ')
        : String(order.itemsSummary || '');

      sheet.appendRow([
        orderId,
        order.createdAt || new Date().toISOString(),
        (order.customerInfo && order.customerInfo.name) || '',
        (order.customerInfo && order.customerInfo.email) || '',
        (order.customerInfo && order.customerInfo.phone) || '',
        (order.customerInfo && order.customerInfo.deliveryMethod) || 'delivery',
        (order.customerInfo && order.customerInfo.address) || '',
        itemsSummary,
        Number(order.total || 0),
        order.paymentMethod || 'upi',
        order.status || 'pending'
      ]);

      return jsonResponse({ status: 'ok', created: true, orderId: orderId });
    }

    if (action === 'updateStatus' && body.orderId) {
      const targetId = String(body.orderId).trim();
      const newStatus = String(body.status || 'pending').trim().toLowerCase();
      const values = sheet.getDataRange().getValues();

      for (let i = 1; i < values.length; i++) {
        if (String(values[i][0] || '').trim() === targetId) {
          sheet.getRange(i + 1, 11).setValue(newStatus);
          return jsonResponse({ status: 'ok', updated: true, orderId: targetId, newStatus: newStatus });
        }
      }
      return jsonResponse({ status: 'error', message: 'Order ID not found: ' + targetId });
    }

    return jsonResponse({ status: 'error', message: 'Unsupported action' });
  } catch (err) {
    return jsonResponse({ status: 'error', message: String(err) });
  }
}
