(() => {
  const $ = id => document.getElementById(id)
  const network = $('network')
  const dialog = $('reader')
  const rail = dialog.querySelector('.switcher')
  const key = document.querySelector('.map-key')
  const cards = [...document.querySelectorAll('.proj-list .proj')]
  // Coordinates locate icon centres in the map. IDs refer to the original articles.
  const layout = [
    ['LAB-02', 'Negative Certificates', 17, 12, 'M4 5h16M12 5v6M6 16v-5h12v5M3 16h6v5H3zM15 16h6v5h-6z'],
    ['LAB-01', 'AI Eval Forge', 50, 19, 'M4 3v17h17M8 15l4-5 3 2 6-8M16 4h5v5'],
    ['ID-01', 'Financial Harness', 83, 11, 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h7M8 16h5'],
    ['ID-05', 'Sales Regression', 15, 44, 'M3 20L21 4M5 12h1M11 7h1M13 16h1M19 11h1'],
    ['ID-03', 'Multi-Agent Orchestration', 48, 50, 'M12 7v4l-7 5m7-5 7 5M9 2h6v5H9zM2 16h6v5H2zM16 16h6v5h-6z'],
    ['ID-02', 'Enterprise RAG', 84, 44, 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6M7 10h6M10 7v6'],
    ['ID-06', 'I:APP · IoT Aid', 16, 78, 'M3 9l9-7 9 7v12H3zM9 21v-7h6v7M11 9h2'],
    ['ID-04', 'HFT Tracking', 51, 83, 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0'],
    ['ID-07', 'Inference Engineering', 83, 76, 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3']
  ]
  // Each edge names a topic present in both endpoints, never a dependency.
  const edges = [
    [0,1,'Forecast evaluation'], [1,2,'Financial reports'], [0,3,'Statistical analysis'],
    [1,4,'Evaluation harnesses'], [2,5,'LangChain · Bedrock'], [4,5,'Retrieval'],
    [3,7,'Python'], [6,7,'YOLO detection'], [5,8,'Language models']
  ]
  const projects = layout.map(([id,label,x,y,path]) => {
    const card = cards.find(c => c.querySelector('.proj-id').textContent.trim() === id)
    return {id,label,x,y,path,card,name:card.querySelector('.name').textContent}
  })
  const makeButton = (label, action) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.addEventListener('click', action)
    return button
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 100 100')
  svg.setAttribute('preserveAspectRatio','none')
  svg.setAttribute('aria-hidden','true')
  network.append(svg)
  const lines = edges.map(([a,b]) => {
    const start = projects[a], end = projects[b]
    const line = document.createElementNS(svg.namespaceURI,'line')
    for (const [attr,value] of Object.entries({x1:start.x,y1:start.y,x2:end.x,y2:end.y})) {
      line.setAttribute(attr,value)
    }
    svg.append(line)
    return line
  })
  const summary = key.textContent
  function highlight(i) {
    const topics = []
    edges.forEach(([a,b,topic],j) => {
      const active = a === i || b === i
      lines[j].classList.toggle('lit',active)
      if (active) topics.push(topic)
    })
    key.textContent = topics.length ? topics.join('  /  ') : summary
  }
  // Move the actual article, keeping lab event listeners, user choices and links.
  const slot = document.createComment('selected project')
  const scroller = dialog.querySelector('.reader-scroll')
  function restore() {
    if (!slot.isConnected) return
    const card = $('project-content').firstElementChild
    card.querySelector('.name').removeAttribute('id')
    slot.replaceWith(card)
  }
  function inspect(i) {
    restore()
    const {card,id} = projects[i]
    card.replaceWith(slot)
    $('project-content').append(card)
    const title = card.querySelector('.name')
    title.id = 'project-title'
    title.tabIndex = -1
    $('position').textContent = id + '   /   ' + (i+1) + ' of ' + projects.length
    $('neighbors').replaceChildren()
    edges.forEach(([a,b,topic]) => {
      if (a !== i && b !== i) return
      const other = a === i ? b : a
      const button = makeButton(projects[other].name, () => inspect(other))
      const tag = document.createElement('span')
      tag.textContent = topic
      button.prepend(tag)
      $('neighbors').append(button)
    })
    projects.forEach((item,j) => item.shortcut.setAttribute('aria-pressed',String(i === j)))
    if (!dialog.open) dialog.showModal()
    scroller.scrollTop = 0
    title.focus({preventScroll:true})
    const current = projects[i].shortcut
    rail.scrollLeft = current.offsetLeft - (rail.clientWidth-current.offsetWidth)/2
  }
  projects.forEach(({name,label,x,y,path},i) => {
    const button = makeButton('', () => inspect(i))
    button.setAttribute('aria-label', name)
    button.setAttribute('aria-haspopup','dialog')
    button.style.left = x+'%'
    button.style.top = y+'%'
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg><span></span>'
    const caption = button.lastElementChild
    caption.textContent = label
    if (label === 'Multi-Agent Orchestration') {
      caption.textContent = 'Multi-Agent'
      const suffix = document.createElement('span')
      suffix.className = 'long-label'
      suffix.textContent = ' Orchestration'
      caption.append(suffix)
    }
    for (const event of ['focus','pointerenter']) button.addEventListener(event,()=>highlight(i))
    for (const event of ['blur','pointerleave']) button.addEventListener(event,()=>highlight(-1))
    network.append(button)
    const shortcut = makeButton(label, () => inspect(i))
    shortcut.setAttribute('aria-label',name)
    projects[i].shortcut = shortcut
    rail.append(shortcut)
  })
  // Reuse the same articles and lab state for the featured entry points.
  document.querySelectorAll('[data-project]').forEach(button => {
    const i = projects.findIndex(item => item.id === button.dataset.project)
    button.setAttribute('aria-haspopup','dialog')
    button.addEventListener('click', () => {
      inspect(i)
      const demo = projects[i].card.querySelector('details')
      if (demo) demo.open = true
    })
  })
  // Preserve direct links into the now collapsible project and timeline sections.
  function revealTarget() {
    const target = $(location.hash.slice(1))
    const fold = target?.closest('details')
    if (fold) {
      fold.open = true
      target.scrollIntoView()
    }
  }
  window.addEventListener('hashchange', revealTarget)
  document.querySelectorAll('a[href="#map"], a[href="#systems"], a[href="#trajectory"]').forEach(link => {
    link.addEventListener('click', () => {
      $(link.hash.slice(1)).closest('details').open = true
    })
  })
  revealTarget()
  network.addEventListener('keydown', event => {
    const index = [...network.querySelectorAll('button')].indexOf(event.target)
    const next = {
      ArrowLeft: index-1, ArrowRight: index+1,
      ArrowUp: index-3, ArrowDown: index+3,
      Home: 0, End: projects.length-1
    }[event.key]
    if (next === undefined || event.altKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    network.querySelectorAll('button')[(next+projects.length)%projects.length].focus()
  })
  $('dismiss').addEventListener('click',()=>dialog.close())
  dialog.addEventListener('close',restore)
  dialog.addEventListener('keydown',event => {
    if (!rail.contains(event.target)) return
    const index = projects.findIndex(item=>item.shortcut===event.target)
    const next = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:projects.length-1}[event.key]
    if (next !== undefined) {
      event.preventDefault()
      projects[(next+projects.length)%projects.length].shortcut.focus()
    }
  })
  const nav = [...document.querySelectorAll('.sections a')]
  const progress = document.querySelector('.reading')
  function updateScroll() {
    const max = document.documentElement.scrollHeight-innerHeight
    progress.style.transform = 'scaleX('+Math.min(1,scrollY/Math.max(1,max))+')'
    const active = nav.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top < innerHeight*.45).pop()
    for (const a of nav) {
      if (a===active) a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    }
  }
  window.addEventListener('scroll',updateScroll,{passive:true})
  window.addEventListener('resize',updateScroll)
  document.addEventListener('toggle',updateScroll,true)
  updateScroll()
})()
