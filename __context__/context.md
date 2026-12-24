# Personal Webiste
This is a `Web REST API` for a peronsal website. It will primairy serves as a main place for things I want to share, like projects, tools and other things

# Features
There will be many features now or in the future. For now let me explain what should it have

### Protection
There will be one and only one user in the system that is me meainng no one can modify or create any kind of resources except the authenticated people. In addition to that, there is no feature of creating users and for me I will write a script to create a user in the database to signin. The system will use `JWT` refresh and access tokens and a way of `Authorization and Authentication`
so the model roughly

1. Email
2. firstName
3. lastName
2. password
3. createdAt
4. updatedAt



### Uploading Projects
I should be able to upload projects in `markdown` format so we need to keep them in the database table as `text` field. In addition to that the project will have multiple metadata. As of current time:
1. Title
2. Categories (more on that later)
3. Skills used (more on that later)
4. Content (the md one keep it TEXT)
4. Date of completion
5. Date of creating the project (in the database)
6. Date of updating the project (in the database)
7. Cover pic
8. Video object name in R2
9. isFeatured


now the categories are many-to-many relataion ship with other category table

the skills are another entity in the system

Video is also antoher entity as I need to store multiple qualties in the future for the same video to be able to watch it even for who has a bad internet speed. But for now we will create the table but we will have only one record

I must be able to upload categories for projects

### Uploading Skills
This is set alone here as it will have those properites
1. Title (The actual skill)
2. Icon (store it normal varchar now, more on that when implementing the frontend, we will make it enum later)
3. Category (another entity in the system pretty much like projects)
4. isFeatured

the isFeatured is mainly used for filtering purposes only

### Uploading languages
Here it's very simple
1. Lang (Keep it string, don't add any rule)
2. Professioncy level (Add enum {Native, Proficient, Advanced, Upper-Intermediate, Intermediate, Elementary, Beginner})


### Uploading experience
This is also must be a markdown I can edit it freely beside that there is a bunch of metadata

1. Company name (string)
2. Designation (keep it string)
3. Location (string)
4. Start date (date only)
5. End sate (date only, nullable)
6. Highlights (store them in another table and reference them from here. There is no highlight without an experience)
7. Skills (take them from skills table)
8. Certificates (from a model named certificates, and note this M:N between certificates and experience)

now the model certificates will contains this structure

1. Certificate (URL to file)
2. Title (Normal string)


### Uploading Education
1. Title
2. Provide (string, optional)
2. Duration (string, optional)
3. Certificate (optional, singular)


now as I mentioned all of those are publically accessible but for any CRUD (except Read) is for authenticated only
