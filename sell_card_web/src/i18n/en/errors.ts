import { SITE } from "@/constants/site";

import type { ErrorMessages } from "../types";
import { admin } from "./admin";

// Câu lỗi tiếng Anh do server trả về. Đủ từng mục như vi/errors.ts (kiểu ErrorMessages).

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const errors: ErrorMessages = {
  format: admin.format,
  validation: admin.validation,
  orderStatuses: admin.orderStatuses,
  userRoles: admin.admin.users.roles,

  invalidBody: "The data sent isn't valid.",
  saveFailed: "Couldn't save because of a server error. Try again in a few minutes.",

  query: {
    invalid: (field, value) => `invalid ${field}: ${value}`,
    notAmount: (field) => `${field} must be a whole number, 0 or more`,
    range: (field, max) => `${field} must be a whole number from 1 to ${max}`,
    fromOne: (field) => `${field} must be a whole number, 1 or more`,
    page: "page",
    status: "status",
    payment: "payment",
    shipping: "delivery",
    sort: "sort order",
    type: "type",
    game: "game",
    role: "role",
  },

  access: {
    signInRequired: "You need to sign in to do this.",
    forbidden: "Your account doesn't have permission to do this.",
  },

  card: { notFound: "Card not found" },

  order: {
    missing: admin.checkout.missing,
    emptyCart: admin.cart.empty,
    cartInvalid: "Your cart isn't valid.",
    cartCheckFailed: "Couldn't check your cart.",
    lineInvalid: "Your cart has an item that isn't valid. Reload the page and try again.",
    linePriceInvalid: "Your cart has a price that isn't valid. Reload the page and try again.",
    quantityRange: (max) => `The quantity of each item must be from 1 to ${max}.`,
    tooManyLines: (max) => `An order can have up to ${max} different items.`,
    bodyInvalid: "The order data isn't valid.",
    tooLong: (field, max) => `${field} can be up to ${max} characters.`,
    fullName: admin.common.fullName,
    province: admin.checkout.province,
    address: admin.checkout.address,
    reason: "The reason",
    note: "The note",
    chooseShipping: "Choose a delivery method.",
    paymentUnavailable: "The shop doesn't accept this payment method yet. Reload the page and choose another.",

    product: (name) => `"${name}"`,
    someProduct: "An item in your cart",
    maxEach: (product, max) => `${product}: you can order up to ${max} of each item.`,
    quantityOf: (product, max) => `${product}: the quantity must be from 1 to ${max}.`,
    offSale: (product) => `${product} is no longer for sale. Remove it from your cart.`,
    soldOut: (product) => `${product} just sold out. Remove it from your cart.`,
    onlyLeft: (product, count) => `Only ${count} left of ${product}. Lower the quantity in your cart.`,
    thenOrderAgain: "Then place your order again.",
    priceNow: (product, now, before) => `${product} is now ${now} (your cart showed ${before})`,
    pricesChanged: (changes) =>
      `Prices just changed: ${changes}. Your cart now shows the new prices. Check the total, then select Place order.`,
    justOffSale: (product) => `${product} was just taken off sale. Remove it from your cart and order again.`,
    justSoldOut: (product) =>
      `Someone just ordered ${product} and there isn't enough left. Lower the quantity or remove it, then order again.`,
    justRepriced: "A price changed while you were ordering. Review your cart and order again.",
    fullToday: "The shop has reached its order limit for today. Order again tomorrow, or call the hotline for help.",
    rateLimited: `Too many orders have come from your network. Try again later, or call ${SITE.hotline} and we'll place it for you.`,
    tooManyPending: `This phone number already has 3 pending orders. Wait for the shop to confirm them, or call ${SITE.hotline}.`,
    placeFailed:
      "Your order wasn't placed because of a server error. What you typed is still in the form. Try again in a few minutes.",

    lookupNotFound: "No order matches this order code and phone number.",
    lookupLimited: "Too many lookups. Try again in about 10 minutes.",
    lookupFailed: "Couldn't look up the order because of a server error. Try again in a few minutes.",

    notFound: (code) => `Order ${code} not found.`,
    statusInvalid: "The order status isn't valid.",
    trackingMissing: "Enter a tracking number before marking the order as shipped.",
    trackingInvalid: "Tracking numbers can only contain letters, numbers and . - _, up to 50 characters.",
    cancelReasonMissing: "Enter a reason for cancelling.",
    returnReasonMissing: "Enter a reason for the return.",
    cannotMove: (from, to) => `This order is "${from}" and can't be moved to "${to}". Reload the page to see the latest status.`,
    changedElsewhere: "This order was just updated somewhere else. Reload the page to see the latest status.",
    updateFailed: "Couldn't update the order because of a server error. Try again in a few minutes.",
    paymentStatusInvalid: "The payment status can only be paid or refunded.",
    cannotMarkPaid:
      "You can only record a payment for unpaid orders that aren't COD, cancelled or returned. Reload the page to see the latest status.",
    cannotMarkRefunded:
      "You can only record a refund for paid orders that were cancelled or returned. Reload the page to see the latest status.",
    paymentFailed: "Couldn't save the payment because of a server error. Try again in a few minutes.",
  },

  product: {
    required: (field) => `Enter the ${field}.`,
    tooLong: (field, max) => `${capitalize(field)} can be up to ${max} characters.`,
    fields: {
      setCode: "set code",
      setName: "set name",
      type: "product type",
      name: "product name",
      certificate: "certificate number",
      number: "card number",
      rarity: "rarity",
      note: "note",
    },
    priceInvalid: "The price must be a whole number greater than 0.",
    costInvalid: "The cost must be a whole number, 0 or more, or left empty.",
    conditionInvalid: "The card condition isn't valid.",
    chooseGame: "Choose the game for the new set.",
    releaseDateInvalid: "The release date isn't valid.",
    setInvalid: "The set isn't valid.",
    languageInvalid: "The language isn't valid.",
    finishInvalid: "The finish isn't valid.",
    chooseGrader: "Choose a grading company.",
    gradeInvalid: "The grade must be from 1 to 10, for example 10 or 9.5.",
    needPrice: admin.admin.product.needPrice,
    duplicateCondition: "Enter each condition only once.",
    stockInvalid: "The quantity must be a whole number, 0 or more.",
    quantityInvalid: "The quantity must be a whole number, 1 or more.",
    adjustReasonMissing: "Enter a reason for the stock change.",
    numberMissing: "Enter the number printed on the card.",
    rarityMissing: "Enter the rarity.",

    typeGone: "This product type is no longer used. Reload the page and choose another.",
    notFound: "This product wasn't found.",
    setNotFound: "This set wasn't found.",
    categoryChanged: "A product can't move to another category (for example, single card to sealed). Add a new product instead.",
    setExists: "This game already has a set with that code. Choose it from the list.",
    chooseSet: "Choose the product's set.",
    gradeMissing: "Enter the grading company, grade and certificate number.",
    duplicate: (id) => `This product already exists (${id}). Open it to add a condition or receive stock.`,
    conditionMismatch: "Only single cards are sold by condition, and every single-card row needs one.",
    needActiveOption: "A product on sale needs at least one option on sale. To stop selling it, hide the whole product.",
    quantityRejected: "The quantity isn't valid.",
    optionNotFound: "This option wasn't found. Reload the page and try again.",
    stockTooLow: (max) => `You can remove up to ${max}, not counting items reserved for pending orders.`,
    slabSingle: "Each certificate number is one unique card, so stock can't be more than 1. Add other cards as new products.",
    databaseOutdated:
      "The database is missing functions or the image bucket, so nothing was saved. Ask the site manager to run only parts 6 and 10 of sql/tcg_shop_schema.sql in Supabase. Don't run the whole file: it deletes all shop data.",

    chooseImage: "Choose an image to upload.",
    imageTooLarge: admin.admin.product.imageTooLarge,
    imageInvalid: "This file isn't a JPG, PNG or WebP image.",
  },

  user: {
    notFound: "This user wasn't found.",
    oneChange: "Change either the role or the lock, not both at once.",
    roleInvalid: (role) => `Invalid role: ${role}.`,
    lockedInvalid: "`locked` must be true or false.",
    changeMissing: "`role` or `locked` is missing.",
    adminOnly: "Only admins can change user roles.",
    ownRole: "You can't change your own role. Ask another admin to do it.",
    lastAdmin: (role) => `This is the last admin, so the role can't be changed to ${role}. Make someone else an admin first.`,
    cannotLock: "Your account can't lock or unlock users.",
    ownLock: "You can't lock or unlock your own account.",
    lockAdmin: "Staff can't lock or unlock admin accounts.",
    cannotReset: "Your account can't send password reset emails.",
    noEmail: "This account has no email (it signs in with a one-time code by phone), so a reset link can't be sent.",
    isLocked: "This account is locked. Unlock it before sending a password reset email.",
    emailLimited: "An email was just sent to this account, or the email limit was reached. Try again in a few minutes.",
    roleFailed: "Couldn't change the role because of a server error. Try again later.",
    lockFailed: "Couldn't lock the account because of a server error. Try again later.",
    unlockFailed: "Couldn't unlock the account because of a server error. Try again later.",
    resetFailed: "Couldn't send the password reset email because of a server error. Try again later.",
  },
};
