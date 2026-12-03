/* Detailed use cases for product pages, keyed by product id.
 * Each entry is [title, one or two sentences on why this configuration suits it].
 * tools/seo-build.js shows these as cards in "What it's built for"; products without an entry
 * keep the short useCases labels from data/product-details.js. Build-time only: no page loads this file.
 */
window.USE_CASE_DETAILS = {

    // ---- Rack servers ----
    'smc-gold-sys-112h-tn-02-g2': [
        ['Bare-metal compute and IaaS', 'A 32-core Xeon 6 with 1TB of memory in 1U: rent out whole servers or carve them into large VMs for hosting customers.'],
        ['Virtualization hosts', 'Enough memory per core to run dense VMware, Proxmox or Hyper-V clusters without running out of RAM before CPU.'],
        ['Databases and ERP', 'Fast local NVMe and a large memory footprint keep SQL Server, PostgreSQL and SAP workloads in memory.'],
        ['Kubernetes worker nodes', 'A compact, single-socket node that scales out a container platform one rack unit at a time.'],
    ],
    'smc-gold-as-2115hs-tnr-02-g2': [
        ['In-memory databases', '96 EPYC cores and 768GB of DDR5-6400 suit SAP HANA, Redis and other databases that live in RAM.'],
        ['Real-time analytics', '15.36TB of flash and high memory bandwidth keep BI dashboards and analytical queries responsive.'],
        ['Data warehousing', 'One socket with very high core count lowers per-core licensing while still crunching large datasets.'],
        ['Virtualization consolidation', 'Replace several older two-socket servers with one 2U system.'],
    ],
    'smc-gold-as-2126hs-tn-01-g2': [
        ['Private cloud consolidation', '384 cores and 1.5TB of memory in 2U let you collapse racks of older hosts into a few servers.'],
        ['Large VM and VDI farms', 'Hundreds of virtual desktops or VMs per server, with room to grow.'],
        ['High-performance computing', 'Dense AMD EPYC cores for simulation, modelling and batch jobs.'],
        ['Kubernetes and microservices', 'Thousands of containers per node for SaaS platforms and internal developer clouds.'],
    ],
    'smc-gold-sys-222h-tn-01-g2': [
        ['Private cloud and virtualization', 'Two 48-core Xeon 6 processors and 1TB of memory make a balanced VMware, Proxmox or OpenStack host.'],
        ['Enterprise applications', 'Runs ERP, CRM and line-of-business databases side by side.'],
        ['Hyper-converged infrastructure', 'NVMe bays in 2U suit vSAN, Nutanix or Ceph clusters that pool storage and compute.'],
        ['Disaster recovery site', 'A capable standby host for replicating production workloads.'],
    ],
    'smc-gold-as-1126hs-tn-01-g2': [
        ['Bare-metal compute and IaaS', 'Two high-frequency EPYC 9355 processors and 1.5TB of memory in 1U for dedicated server hosting.'],
        ['Latency-sensitive workloads', '3.55GHz base clocks suit trading systems, game servers and per-core-licensed databases.'],
        ['Virtualization hosts', 'High memory per server for large VMs and dense consolidation.'],
        ['CI/CD and build farms', 'Fast cores shorten compile and test times for development teams.'],
    ],
    'smc-gold-as-1115cs-tnr-01-g2': [
        ['Metadata node for AI storage', 'A 64-core EPYC with 384GB serves metadata and file services for parallel file systems feeding GPU clusters.'],
        ['Compute node for AI pipelines', 'Data preparation, ETL and feature engineering ahead of GPU training.'],
        ['Cloud and web infrastructure', 'Efficient single-socket 1U node for scale-out web, API and application tiers.'],
        ['Software-defined storage controller', 'NVMe bays and fast networking for Ceph, MinIO or similar platforms.'],
    ],
    'smc-gold-as-1115cs-tnr-02-g2': [
        ['Web hosting', 'An efficient 16-core 1U node for shared and VPS hosting, websites and web applications.'],
        ['SMB infrastructure', 'File, print, domain controller, email and business applications for a growing company.'],
        ['Application and API servers', 'Low power draw and a small footprint for front-end and middleware tiers.'],
        ['Branch-office virtualization', 'A handful of VMs for a regional office on one dependable server.'],
    ],
    'smc-gold-sbi-612b-1ne34-01-g2': [
        ['Financial services computing', 'Many independent blade nodes for risk models, back-testing and Monte Carlo simulation.'],
        ['EDA and engineering simulation', 'High-clock Xeon 6 nodes for chip design, CFD and finite-element analysis.'],
        ['3D rendering farms', 'Scale rendering across blades in one chassis with shared power and networking.'],
        ['AI and data processing', 'Dense compute for data preparation and CPU inference at scale.'],
    ],
    'smc-gold-as-3015mr-h8tnr-01-g2': [
        ['Dedicated server hosting', 'Eight independent servers in 3U: rent each node out as its own bare-metal machine.'],
        ['Cloud gaming', 'High-clock EPYC 4565P nodes at up to 5.7GHz for game servers and streaming sessions.'],
        ['Web and application hosting', 'Many isolated nodes with low cost per server for hosting providers.'],
        ['Edge and CDN nodes', 'Dense, power-efficient compute for caching and content delivery.'],
    ],
    'smc-gold-sys-511e-wr-01-g2': [
        ['SMB virtualization', 'An entry Xeon server for a few VMs: file server, domain controller and business applications.'],
        ['Cloud infrastructure services', 'DNS, monitoring, backup and management services for a private cloud.'],
        ['Branch-office server', 'A short-depth, quiet system that fits small server rooms.'],
        ['Development and test', 'An affordable host for staging environments and lab work.'],
    ],
    'smc-gold-as-1015a-mt-01-g2': [
        ['Remote and branch offices', 'A 1U server for file sharing, identity and local applications at a branch office.'],
        ['Edge virtualization', 'Fast 4.5GHz cores for a few VMs close to where data is produced.'],
        ['Network services', 'Firewall, VPN, DNS and DHCP appliances on standard hardware.'],
        ['Small business server', 'An affordable, reliable first rack server.'],
    ],

    // ---- Desktops and client PCs ----
    'smc-gold-sys-c542i-11302u': [
        ['Private / sovereign AI endpoint', 'Run AI assistants and chat models on a desktop that keeps company documents on-premises, with nothing sent to a public cloud.'],
        ['Local AI and automation for SMBs', 'The Core Ultra 7 with its built-in NPU runs small language models, transcription and document processing at the desk.'],
        ['Developer workstation', '20 cores, 32GB of DDR5 and a 1TB NVMe SSD for coding, containers and testing AI apps locally.'],
        ['Secure office desktop', 'Server-grade build quality and manageability for finance, legal and government users.'],
    ],
    'smc-gold-as-c521d-31101u': [
        ['Business desktop', 'Reliable everyday PC for office productivity, ERP clients and web applications.'],
        ['Point-of-sale back office', 'Runs store management and accounting software in shops and branches.'],
        ['Thin edge server', 'An EPYC 4004 processor with ECC memory support makes it dependable enough to host a small local service.'],
        ['Reception and front desk', 'A compact, quiet machine for hotel and clinic front desks.'],
    ],
    'smc-gold-as-c521d-21101u': [
        ['Business AI desktop', 'A 6-core EPYC 4004 desktop for Copilot-style assistants and AI features in office software.'],
        ['Finance and accounting', 'Dependable performance for spreadsheets, ERP and reporting tools.'],
        ['Engineering office', 'Runs CAD viewers, project tools and documentation side by side.'],
        ['Small office server', 'Doubles as a file or print server for a small team.'],
    ],
    'smc-gold-as-c521d-11302u': [
        ['Compact AI-ready desktop', 'An 8-core Ryzen 9700X and 32GB of DDR5 in a slim tower for local AI tools and heavy multitasking.'],
        ['Content creation', 'Fast cores for photo editing, video cutting and design work.'],
        ['Software development', 'Quick builds and local containers for developers.'],
        ['Space-limited offices', 'Slim tower that fits under desks and in shared workspaces.'],
    ],

    // ---- GPU and AI servers ----
    'smc-gold-sys-822gs-nb3rt-01-g2': [
        ['Large-scale AI inference', 'Eight NVIDIA Blackwell Ultra B300 GPUs serve the largest open models to many users at once.'],
        ['LLM training and fine-tuning', 'HGX B300 with NVLink trains and fine-tunes foundation models on your own data.'],
        ['Sovereign AI platforms', 'Keep national or regulated data in the UAE while running frontier-scale models.'],
        ['AI factory building block', 'Scales out with InfiniBand or Spectrum-X networking into multi-node GPU clusters.'],
    ],
    'smc-gold-sys-822gs-nb3rt-02-g2': [
        ['Large-scale AI inference', 'Eight NVIDIA Blackwell Ultra B300 GPUs serve the largest open models to many users at once.'],
        ['LLM training and fine-tuning', 'HGX B300 with NVLink trains and fine-tunes foundation models on your own data.'],
        ['Sovereign AI platforms', 'Keep national or regulated data in the UAE while running frontier-scale models.'],
        ['AI factory building block', 'Scales out with InfiniBand or Spectrum-X networking into multi-node GPU clusters.'],
    ],
    'smc-gold-as-8126gs-nb3rt-01-g2': [
        ['Large-scale AI inference', 'Eight Blackwell Ultra B300 GPUs with high-frequency EPYC 9575F hosts serve large models with low latency.'],
        ['LLM training and fine-tuning', 'HGX B300 with NVLink trains and adapts foundation models on private data.'],
        ['Scientific computing and HPC', 'GPU-accelerated simulation, genomics and climate modelling.'],
        ['GPU cloud services', 'Rent GPU capacity to customers as a sovereign AI cloud in the region.'],
    ],
    'smc-gold-sys-212gb-fnr-01-g2': [
        ['AI agent workflows (SaaS)', 'Two RTX PRO 6000 Blackwell GPUs run the models behind AI agents and copilots in a SaaS product.'],
        ['Private LLM inference', 'Host 70B-class open models on-premises for internal chat and document search.'],
        ['Graphics and visualization', 'Virtual workstations, rendering and digital twins on professional GPUs.'],
        ['Video analytics', 'Process many camera streams at once for security and operations.'],
    ],
    'smc-gold-as-5126gs-tnrt-01-g2': [
        ['AI agent workflows (SaaS)', 'Two RTX PRO 6000 Blackwell GPUs with room to add more as an AI product grows.'],
        ['Private LLM inference', 'Serve open models on your own hardware with predictable cost.'],
        ['Fine-tuning and RAG', 'Adapt models to company data and run retrieval pipelines next to the data.'],
        ['Rendering and simulation', 'Professional GPUs for engineering visualization and 3D rendering.'],
    ],
    'smc-gold-sys-422ga-nrt-01-g2': [
        ['AI agent platform (PaaS)', 'Four RTX PRO 6000 Blackwell GPUs power a shared platform where teams deploy their own AI agents and models.'],
        ['Multi-model inference', 'Serve several LLMs, vision and speech models side by side.'],
        ['Fine-tuning', 'Enough GPU memory to fine-tune mid-sized models on private data.'],
        ['Virtual workstations', 'Share professional GPUs across designers and engineers.'],
    ],
    'smc-gold-sys-422ga-nrt-02-g2': [
        ['AI agent platform (PaaS)', 'Eight RTX PRO 6000 Blackwell GPUs host a shared AI platform for many teams and customers.'],
        ['Large-model inference', '768GB of combined GPU memory runs very large open models without a datacenter GPU cluster.'],
        ['Fine-tuning and training', 'Train and adapt models on private data on-premises.'],
        ['Digital twins and simulation', 'NVIDIA Omniverse, rendering and industrial simulation at scale.'],
    ],
    'smc-gold-ars-511gd-nb-lcc-01-g2': [
        ['AI agent development', 'A Blackwell Ultra GPU and Grace CPU at the desk to build, test and run AI agents before deploying them.'],
        ['Local model fine-tuning', 'Large unified memory to fine-tune big models without booking cluster time.'],
        ['Research and prototyping', 'Datacenter-class performance in a liquid-cooled workstation for AI research teams.'],
        ['Private AI for sensitive data', 'Keep models and data inside the office for regulated industries.'],
    ],

    // ---- Storage ----
    'smc-gold-asg-2015s-e1cr24l-01-g2': [
        ['Big data analytics', '528TB of raw capacity in 2U for Hadoop, Spark and data-lake workloads.'],
        ['Content repository', 'Store media libraries, documents and records at a low cost per terabyte.'],
        ['Backup target', 'A large disk target for Veeam, Commvault and other backup software.'],
        ['Video surveillance archive', 'Long retention for many camera streams.'],
    ],
    'smc-gold-as-2015cs-tnr-01-g2': [
        ['Storage for IaaS', 'Hybrid NVMe and HDD capacity to back virtual machines and cloud services.'],
        ['Software-defined storage node', 'A building block for Ceph, MinIO or TrueNAS clusters.'],
        ['File and object storage', 'Shared storage for teams, applications and archives.'],
        ['Backup and replication', 'An affordable disk tier for backups and offsite copies.'],
    ],
    'smc-gold-ssg-542b-de1cr90-01-g2': [
        ['Scale-out object storage', 'Two nodes and up to 90 top-loading drives in 4U for S3-compatible storage at petabyte scale.'],
        ['Backup and archive repositories', 'Very low cost per terabyte for long-term retention and immutable backups.'],
        ['Video surveillance and media archives', 'Store footage and media from hundreds of cameras or production teams.'],
        ['Data lakes for AI and analytics', 'Hold the raw data that feeds AI training and analytics pipelines.'],
    ],

    // ---- Edge ----
    'smc-gold-as-e300-14gr-01-g2': [
        ['Branch office server', 'A compact 16-core EPYC box that runs the applications of a branch office locally.'],
        ['Retail store appliance', 'Point of sale, inventory and in-store analytics in one small, quiet system.'],
        ['Edge virtualization', 'A few VMs close to where data is created, with no server room needed.'],
        ['Network and security services', 'Firewall, SD-WAN and VPN on standard hardware.'],
    ],
    'smc-gold-sys-111ad-hn2-01-g2': [
        ['Self-checkout kiosks', 'Runs self-checkout and payment software reliably in retail stores.'],
        ['Point of sale', 'A compact system for tills and order points.'],
        ['Digital signage', 'Drives in-store screens and menu boards.'],
        ['Retail edge analytics', 'Counts footfall and monitors shelves with local AI.'],
    ],
    'smc-gold-sys-e300-14ar-01-g2': [
        ['Branch office and retail store servers', 'A compact Core Ultra system for local applications in shops and branches.'],
        ['Network and security appliances', 'Firewall, SD-WAN and VPN gateways on standard x86 hardware.'],
        ['Edge AI inference with the integrated NPU', 'Run vision and language models locally without a separate GPU.'],
        ['Digital signage and kiosks', 'Drives screens and self-service kiosks in public spaces.'],
    ],
    'smc-gold-ars-e103-jonx-h2-01-g2': [
        ['Computer vision and video analytics', 'NVIDIA Jetson Orin NX analyses camera streams on site, with no data leaving the premises.'],
        ['Smart retail and smart city sensors', 'Fanless and compact for footfall counting, parking and traffic monitoring.'],
        ['Industrial inspection on the factory floor', 'Spots defects on production lines in real time.'],
        ['Robotics and autonomous machines', 'On-board AI for robots, AMRs and drones.'],
    ],
};
