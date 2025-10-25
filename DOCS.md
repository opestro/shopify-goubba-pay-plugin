Checkout
Goubba Checkout is a secure online payment gateway designed exclusively for partners within the Goubba ecosystem. It enables third-party platforms—such as e-commerce stores, mobile apps, and service providers—to integrate Goubba Payments as a seamless checkout option.

By integrating Goubba Checkout, partners can:

Offer users a fast and frictionless way to pay using their Goubba Wallet or Goubba Gift Cards.

Track transactions in real time.

Provide secure, encrypted payment flows.

Ensure user trust with a fully native payment experience.

This documentation provides everything needed to integrate Goubba Checkout into your platform—from setting up a session to handling payment status updates and securing your environment.

Authentication
All API requests must be authenticated using an Authorization header containing your API token.

Header Example:

api-key : "132..."

IP Whitelisting :
For added security, only requests from pre-approved IP addresses are accepted.

Your server IP must be whitelisted in your merchant account settings before any API interaction.

Requests from non-whitelisted IPs will be rejected with a 403 Forbidden response.

You can manage your allowed IPs by contacting the support.

———————————————

Environments
Environment	Base URL
Sandbox	https://stage.admin.goubba.com/api/v1
Production	https://api.goubba.com/api/v1

---------------

POST
Initiate Online Checkout
https://api.goubba.com/api/v1/business/checkout/initiate
Description:
This endpoint initiates the checkout process for an online payment. The partner sends the required payment information, including an order ID, callback URLs for success, a cancel_url for failure, and the transaction amount. Once initiated, the Goubba API generates and returns a payment page URL. The customer is redirected to this page to complete the payment process.

invoice : is the invoice id 
order_id:  is the order id 
amount : the transaction amount
cancel_url : the url where Goubba API redirect in case of failure of cancel

callback_url : the url where Goubba API redirect in case of success

extra(optional) : a json object to add any optional data

HEADERS
api-key
MIGeMA0GCSqGSIb3DQEBAQUAA4GMADCBiAKBgFrrRuEuaDytghWDXYFIXqY0aqLG

Body
raw (json)
json
{
    "order_id": "AZERTY123456",
    "callback_url": "https://partner.com/success",
    "cancel_url": "https://partner.com/failed",
    "amount": 1000
}

curl --location 'https://api.goubba.com/api/v1/business/checkout/initiate' \
--header 'api-key: MIGeMA0GCSqGSIb3DQEBAQUAA4GMADCBiAKBgFrrRuEuaDytghWDXYFIXqY0aqLG' \
--data '{
    "order_id" : "AZERTY123456",
    "callback_url" : "https://partner.com/success",
    "cancel_url" : "https://partner.com/failed",
    "amount" :1000
}'

response example : 
{
  "status": "success",
  "data": {
    "transaction": {
      "id": "9d365e1a-e73a-43ae-8745-9938272b3604",
      "number": "2024_000005",
      "brand_logo": "http://127.0.0.1:8000/storage/brands/logos/9KckiXAEmoHxj1hkYal4OrZl5gT9oM42ABpqH8b0.webp",
      "amount": 1000,
      "invoice": "AZERTY123456",
      "origin": "ecommerce",
      "remaining": null,
      "extra": {
        "type": "link"
      },
      "status": "pending",
      "created_at": "2024-10-10T13:52:06.000000Z",
      "updated_at": "2024-10-10T13:52:06.000000Z"
    },
    "type": "link",
    "link": "http://localhost:5173?transaction=9d365e1a-e73a-43ae-8745-9938272b3604"
  }
}

---------------

POST
Confirm Status For Online Checkout
https://api.goubba.com/api/v1/business/checkout/confirm/9dcee60e-b784-41c9-bb67-eb4a2b132185
Description:
This endpoint is used to confirm the status of an online checkout transaction. The partner sends the unique session ID received during the initiation process, and the system returns the status of the transaction (e.g., successful, pending, or failed).

HEADERS
api-key
MIGeMA0GCSqGSIb3DQEBAQUAA4GMADCBiAKBgFrrRuEuaDytghWDXYFIXqY0aqLG

POST
curl --location 'https://api.goubba.com/api/v1/business/checkout/confirm/9d365eb9-08a4-4bc2-855c-5ecf85b0182e' \
--header 'api-key: MIGeMA0GCSqGSIb3DQEBAQUAA4GMADCBiAKBgFrrRuEuaDytghWDXYFIXqY0aqLG' \
--data ''

resopnse example : 
{
  "status": "success",
  "data": {
    "id": "9d365eb9-08a4-4bc2-855c-5ecf85b0182e",
    "status": "pending",
    "amount": 1000,
    "invoice": "AZERTY123456",
    "extra": {
      "type": "link"
    }
  }
}