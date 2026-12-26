import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemas'

export default defineConfig({
  name: 'sayed-portfolio',
  title: "Sayed's Portfolio CMS",

  projectId: 'sb63ac2i',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Projects')
              .child(
                S.documentList()
                  .title('All Projects')
                  .filter('_type == "project"')
                  .defaultOrdering([{ field: 'displayOrder', direction: 'asc' }])
              ),
            S.listItem()
              .title('Testimonials')
              .child(
                S.documentList()
                  .title('All Testimonials')
                  .filter('_type == "testimonial"')
                  .defaultOrdering([{ field: 'displayOrder', direction: 'asc' }])
              ),
            S.listItem()
              .title('Certificates')
              .child(
                S.documentList()
                  .title('All Certificates')
                  .filter('_type == "certificate"')
                  .defaultOrdering([{ field: 'displayOrder', direction: 'asc' }])
              ),
            S.listItem()
              .title('Stories Page')
              .child(S.document().schemaType('storiesPage').documentId('storiesPage')),
            S.listItem()
              .title('Novels')
              .child(
                S.documentList()
                  .title('All Novels')
                  .filter('_type == "story"')
                  .defaultOrdering([{ field: 'displayOrder', direction: 'asc' }])
              ),
            S.listItem()
              .title('Chapters')
              .child(
                S.documentList()
                  .title('All Chapters')
                  .filter('_type == "storyChapter"')
                  .defaultOrdering([{ field: 'number', direction: 'asc' }])
              ),
            S.listItem()
              .title('Characters')
              .child(
                S.documentList()
                  .title('All Characters')
                  .filter('_type == "storyCharacter"')
                  .defaultOrdering([{ field: 'displayOrder', direction: 'asc' }])
              ),
            S.listItem()
              .title('Who Is Sayed Elghanam')
              .child(S.document().schemaType('storyAuthor').documentId('storyAuthor')),
            // Scalable rendering for all other document types (e.g., Articles, Categories)
            ...S.documentTypeListItems().filter(
              (listItem) =>
                !['project', 'testimonial', 'certificate', 'storiesPage', 'story', 'storyChapter', 'storyAuthor', 'storyCharacter'].includes(
                  listItem.getId() as string
                )
            ),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})
