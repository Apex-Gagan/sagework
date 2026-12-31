-- All the published content in one go, as the JSON the React app reads. Its types are in
-- frontend/src/data/content.ts.
select json_build_object(
  'settings', (
    select row_to_json(t) from (
      select show_pending as "showPending", show_books as "showBooks" from site_settings
    ) t
  ),
  'thesis', (
    select row_to_json(t) from (
      select archive, title, summary, url, profile_url as "profileUrl" from thesis
    ) t
  ),
  'publications', array(
    select row_to_json(t) from (
      select kind, year, title, journal, summary, url from publications
      where published order by kind, year desc, position, id
    ) t
  ),
  'whitePaperSeries', array(
    select row_to_json(t) from (
      select key, title, intro, array(
        select row_to_json(p) from (
          select number, title, summary, file from white_papers
          where series = white_paper_series.key and published order by number
        ) p
      ) as papers
      from white_paper_series order by position
    ) t
  ),
  'evidenceTopics', array(select name from evidence_topics order by position),
  'evidenceSources', array(
    select row_to_json(t) from (
      select text, topics, url from evidence_sources where published order by position, id
    ) t
  ),
  'senseStats', array(
    select row_to_json(t) from (
      select sense, focus, figure, finding, imperative, source_url as "sourceUrl" from sense_stats
      where published order by array_position(array['sight', 'sound', 'smell', 'taste', 'touch'], sense)
    ) t
  ),
  'articles', array(
    select row_to_json(t) from (
      select date, title, source, summary, url from articles where published order by date desc, id desc
    ) t
  ),
  'news', array(
    select row_to_json(t) from (
      select date, title, source, summary, url from news where published order by date desc, id desc
    ) t
  ),
  'podcasts', array(
    select row_to_json(t) from (
      select video_id as "videoId", title, guest, show, channel, description from podcasts
      where published order by position, id
    ) t
  ),
  'reels', array(
    select row_to_json(t) from (
      select code, title, tag, seconds, file, poster from reels
      where published and account = 'drshrutipai' order by position, id
    ) t
  ),
  'services', array(
    select row_to_json(t) from (
      select name, summary, detail, deliverables from services
      where published order by position, id
    ) t
  ),
  'sectors', array(
    select row_to_json(t) from (
      select name, description from sectors where published order by position, id
    ) t
  ),
  'engagementModels', array(
    select row_to_json(t) from (
      select name, icon from engagement_models where published order by position, id
    ) t
  ),
  'applications', array(
    select row_to_json(t) from (
      select name, challenge, response from applications where published order by position, id
    ) t
  ),
  'projects', array(
    select row_to_json(t) from (
      select name, sector, place, image, image_alt as "imageAlt", before_image as "beforeImage",
        before_alt as "beforeAlt", before_label as "beforeLabel", after_label as "afterLabel"
      from projects where published order by position, id
    ) t
  ),
  'gutsyPersonalities', array(
    select row_to_json(t) from (
      select name, also_called as "alsoCalled", driven_by as "drivenBy", personality, aura, perception,
        image, face_x as "faceX", face_y as "faceY", face_width as "faceWidth",
        hero_position as "heroPosition"
      from gutsy_personalities where published order by position, id
    ) t
  ),
  'gutsyReels', array(
    select row_to_json(t) from (
      select code, title, tag, seconds, file, poster from reels
      where published and account = 'dr.gutsy' order by position, id
    ) t
  ),
  'questions', array(
    select row_to_json(t) from (
      select topic, question, answer from questions where published order by position, id
    ) t
  ),
  'gutsySocialLinks', array(
    select row_to_json(t) from (
      select network, name, account, url from gutsy_social_links where published order by position
    ) t
  ),
  'socialLinks', array(
    select row_to_json(t) from (
      select network, name, account, url from social_links where published order by position
    ) t
  )
) as content
