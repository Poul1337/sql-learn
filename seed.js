const { Client } = require("pg")
const { faker } = require("@faker-js/faker")

const client = new Client({
  connectionString: "postgresql://admin:secret@localhost:5432/sql_learn"
})

// -------------------- DATA HELPERS --------------------

const categoryNames = [
  "Technology",
  "Travel",
  "Food",
  "Sports",
  "Music",
  "Lifestyle",
]

function generateUser() {
  return {
    username: faker.internet.username(),
    email: faker.internet.email(),
    password_hash: faker.internet.password(),
  }
}

function generateCategory(name) {
  return {
    name,
    slug: faker.helpers.slugify(name).toLowerCase()
  }
}

function generateTag() {
  return faker.word.noun().toLowerCase()
}

function generatePost(userId, categoryId) {
  return {
    user_id: userId,
    category_id: categoryId,
    title: faker.lorem.sentence(4),
    content: faker.lorem.paragraphs(2),
    published: faker.datatype.boolean(),
  }
}

function generateComment(postId, userId) {
  return {
    post_id: postId,
    user_id: userId,
    content: faker.lorem.sentences(2),
  }
}

// -------------------- INSERT HELPERS --------------------

async function insertUser(user) {
  const res = await client.query(
    `INSERT INTO users(username, email, password_hash)
     VALUES($1, $2, $3)
     RETURNING id`,
    [user.username, user.email, user.password_hash]
  )
  return res.rows[0].id
}

async function insertCategory(cat) {
  const res = await client.query(
    `INSERT INTO categories(name, slug)
     VALUES($1, $2)
     RETURNING id`,
    [cat.name, cat.slug]
  )
  return res.rows[0].id
}

async function insertTag(name) {
  const res = await client.query(
    `INSERT INTO tags(name)
     VALUES($1)
     RETURNING id`,
    [name]
  )
  return res.rows[0].id
}

async function insertPost(post) {
  const res = await client.query(
    `INSERT INTO posts(user_id, category_id, title, content, published)
     VALUES($1, $2, $3, $4, $5)
     RETURNING id`,
    [
      post.user_id,
      post.category_id,
      post.title,
      post.content,
      post.published
    ]
  )
  return res.rows[0].id
}

async function insertComment(comment) {
  await client.query(
    `INSERT INTO comments(post_id, user_id, content)
     VALUES($1, $2, $3)`,
    [comment.post_id, comment.user_id, comment.content]
  )
}

async function insertPostTag(postId, tagId) {
  await client.query(
    `INSERT INTO post_tags(post_id, tag_id)
     VALUES($1, $2)`,
    [postId, tagId]
  )
}

// -------------------- MAIN SEED --------------------

async function seed() {
  await client.connect()

  console.log("Seeding started...")

  // USERS
  const userIds = []
  for (let i = 0; i < 120; i++) {
    const id = await insertUser(generateUser())
    userIds.push(id)
  }

  // CATEGORIES
  const categoryIds = []
  for (const name of categoryNames) {
    const id = await insertCategory(generateCategory(name))
    categoryIds.push(id)
  }

  // TAGS
  const tagIds = []
  for (let i = 0; i < 50; i++) {
    const id = await insertTag(generateTag())
    tagIds.push(id)
  }

  // POSTS
  const postIds = []
  for (let i = 0; i < 300; i++) {
    const post = generatePost(
      faker.helpers.arrayElement(userIds),
      faker.helpers.arrayElement(categoryIds)
    )

    const id = await insertPost(post)
    postIds.push(id)
  }

  // COMMENTS
  for (let i = 0; i < 1000; i++) {
    await insertComment(
      generateComment(
        faker.helpers.arrayElement(postIds),
        faker.helpers.arrayElement(userIds)
      )
    )
  }

  // POST_TAGS (MANY TO MANY)
  for (let i = 0; i < 500; i++) {
    await insertPostTag(
      faker.helpers.arrayElement(postIds),
      faker.helpers.arrayElement(tagIds)
    ).catch(() => {}) // ignoruj duplikaty PK
  }

  console.log("Seeding done!")

  await client.end()
}

seed()