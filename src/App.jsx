import ModuleLoadingSkeleton from "./Componets/ModuleLoadingSkeleton";
import React from "react";
import { lazyWithRetry } from "./utils/lazyWithRetry";
import { Routes, Route, Navigate } from "react-router-dom";
import { SmartBrowserRouter, ScrollToTop } from "./Componets/SmartBrowserRouter";

const Landingpage = lazyWithRetry(() => import("./Pages/Landingpage"));
const Dashboard = lazyWithRetry(() => import("./Pages/Dashboard"));
const Login = lazyWithRetry(() => import("./Pages/Login"));
const Register = lazyWithRetry(() => import("./Pages/Register"));
const PrivacyPolicy = lazyWithRetry(() => import("./Pages/PrivacyPolicy"));
const TermsOfService = lazyWithRetry(() => import("./Pages/TermsOfService"));
import { AuthProvider } from "./context/AuthContext";
const Learning = lazyWithRetry(() => import("./Pages/Learning"));
const AIInterviewLanding = lazyWithRetry(() => import("./Pages/AIInterviewLanding"));
const InterviewsDirectory = lazyWithRetry(() => import("./Pages/InterviewsDirectory"));
const CoreTracksSeoPage = lazyWithRetry(() => import("./Pages/seo/CoreTracksSeoPage"));
const ProgrammingSeoPage = lazyWithRetry(() => import("./Pages/seo/ProgrammingSeoPage"));
const FrontendBackendSeoPage = lazyWithRetry(() => import("./Pages/seo/FrontendBackendSeoPage"));
const DbQaMobileSeoPage = lazyWithRetry(() => import("./Pages/seo/DbQaMobileSeoPage"));
const SpecGeneralSeoPage = lazyWithRetry(() => import("./Pages/seo/SpecGeneralSeoPage"));
const CompaniesGlobalSeoPage = lazyWithRetry(() => import("./Pages/seo/CompaniesGlobalSeoPage"));
const CompaniesIndianSeoPage = lazyWithRetry(() => import("./Pages/seo/CompaniesIndianSeoPage"));
const CuratedModulesSeoPage = lazyWithRetry(() => import("./Pages/seo/CuratedModulesSeoPage"));
import {
  INTERVIEW_CATEGORY_ROUTES,
  INTERVIEW_CURATED_MODULE_ROUTES,
} from "../backend/src/seo/urlRegistry.js";
const About = lazyWithRetry(() => import("./Pages/About"));
const GuidesHub = lazyWithRetry(() => import("./Pages/GuidesHub"));
const GuideArticle = lazyWithRetry(() => import("./Pages/GuideArticle"));
const ConceptsHub = lazyWithRetry(() => import("./Pages/ConceptsHub"));
const ConceptCategoryHub = lazyWithRetry(() => import("./Pages/ConceptCategoryHub"));
const ConceptDetail = lazyWithRetry(() => import("./Pages/ConceptDetail"));
const InterviewRoom = lazyWithRetry(() => import("./Pages/InterviewRoom"));
const NotFound = lazyWithRetry(() => import("./Pages/NotFound"));
const OSIntro = lazyWithRetry(() => import("./Componets/OSIntro"));
const OSArchitecture = lazyWithRetry(() => import("./Componets/OSArchitecture"));
const OSSystemsProgramming = lazyWithRetry(() => import("./Componets/OSSystemsProgramming"));
const OSSyscalls = lazyWithRetry(() => import("./Componets/OSSyscalls"));
const OSProcessLifecycle = lazyWithRetry(() => import("./Componets/OSProcessLifecycle"));
const OSScheduling = lazyWithRetry(() => import("./Componets/OSScheduling"));
const OSThreads = lazyWithRetry(() => import("./Componets/OSThreads"));
const OSConcurrency = lazyWithRetry(() => import("./Componets/OSConcurrency"));
const OSMemory = lazyWithRetry(() => import("./Componets/OSMemory"));
const OSVirtualMemory = lazyWithRetry(() => import("./Componets/OSVirtualMemory"));
const OSDemandPaging = lazyWithRetry(() => import("./Componets/OSDemandPaging"));
const OSVirtualization = lazyWithRetry(() => import("./Componets/OSVirtualization"));
const OSFilesystems = lazyWithRetry(() => import("./Componets/OSFilesystems"));
const OSStorage = lazyWithRetry(() => import("./Componets/OSStorage"));
const OSIPC = lazyWithRetry(() => import("./Componets/OSIPC"));
const OSCrashConsistency = lazyWithRetry(() => import("./Componets/OSCrashConsistency"));
const OSKernelArchitecture = lazyWithRetry(() => import("./Componets/OSKernelArchitecture"));
const OSPerformanceDiagnostics = lazyWithRetry(() => import("./Componets/OSPerformanceDiagnostics"));
const OSNetworking = lazyWithRetry(() => import("./Componets/OSNetworking"));
const OSSecurity = lazyWithRetry(() => import("./Componets/OSSecurity"));
const OSAdvancedSync = lazyWithRetry(() => import("./Componets/OSAdvancedSync"));
const OSDesignTesting = lazyWithRetry(() => import("./Componets/OSDesignTesting"));
const OSCapstone = lazyWithRetry(() => import("./Componets/OSCapstone"));
const OSFinalCapstone = lazyWithRetry(() => import("./Componets/OSFinalCapstone"));
const NetworkIntro = lazyWithRetry(() => import("./Componets/NetworkIntro"));
const NetworkModels = lazyWithRetry(() => import("./Componets/NetworkModels"));
const NetworkPhysical = lazyWithRetry(() => import("./Componets/NetworkPhysical"));
const NetworkDataLink = lazyWithRetry(() => import("./Componets/NetworkDataLink"));
const NetworkIPv4 = lazyWithRetry(() => import("./Componets/NetworkIPv4"));
const NetworkIPv6 = lazyWithRetry(() => import("./Componets/NetworkIPv6"));
const NetworkRouting = lazyWithRetry(() => import("./Componets/NetworkRouting"));
const NetworkConfig = lazyWithRetry(() => import("./Componets/NetworkConfig"));
const NetworkTCP = lazyWithRetry(() => import("./Componets/NetworkTCP"));
const NetworkUDP = lazyWithRetry(() => import("./Componets/NetworkUDP"));
const NetworkDNS = lazyWithRetry(() => import("./Componets/NetworkDNS"));
const NetworkAppLayer = lazyWithRetry(() => import("./Componets/NetworkAppLayer"));
const NetworkWireless = lazyWithRetry(() => import("./Componets/NetworkWireless"));
const NetworkSwitching = lazyWithRetry(() => import("./Componets/NetworkSwitching"));
const NetworkFirewalls = lazyWithRetry(() => import("./Componets/NetworkFirewalls"));
const NetworkEnterpriseCloud = lazyWithRetry(() => import("./Componets/NetworkEnterpriseCloud"));
const NetworkThreatModeling = lazyWithRetry(() => import("./Componets/NetworkThreatModeling"));
const NetworkPacketAnalysis = lazyWithRetry(() => import("./Componets/NetworkPacketAnalysis"));
const NetworkAttacksDefenses = lazyWithRetry(() => import("./Componets/NetworkAttacksDefenses"));
const NetworkIdsIpsSoc = lazyWithRetry(() => import("./Componets/NetworkIdsIpsSoc"));
const NetworkProgrammingAutomation = lazyWithRetry(() => import("./Componets/NetworkProgrammingAutomation"));
const NetworkAdvancedRouting = lazyWithRetry(() => import("./Componets/NetworkAdvancedRouting"));
const NetworkSecurityArchitecture = lazyWithRetry(() => import("./Componets/NetworkSecurityArchitecture"));
const NetworkFinalCapstone = lazyWithRetry(() => import("./Componets/NetworkFinalCapstone"));

const CybersecurityIntro = lazyWithRetry(() => import("./Componets/CybersecurityIntro"));
const CybersecurityNetworking = lazyWithRetry(() => import("./Componets/CybersecurityNetworking"));
const CybersecuritySystems = lazyWithRetry(() => import("./Componets/CybersecuritySystems"));
const CybersecurityThreatModeling = lazyWithRetry(() => import("./Componets/CybersecurityThreatModeling"));
const CybersecurityMethodology = lazyWithRetry(() => import("./Componets/CybersecurityMethodology"));
const CybersecurityOSINT = lazyWithRetry(() => import("./Componets/CybersecurityOSINT"));
const CybersecurityRecon = lazyWithRetry(() => import("./Componets/CybersecurityRecon"));
const CybersecurityVulnerabilityAssessment = lazyWithRetry(() => import("./Componets/CybersecurityVulnerabilityAssessment"));
const CybersecurityNetworkSecurity = lazyWithRetry(() => import("./Componets/CybersecurityNetworkSecurity"));
const CybersecurityOSSecurity = lazyWithRetry(() => import("./Componets/CybersecurityOSSecurity"));
const CybersecurityIAM = lazyWithRetry(() => import("./Componets/CybersecurityIAM"));
const CybersecurityCryptography = lazyWithRetry(() => import("./Componets/CybersecurityCryptography"));
const CybersecurityWebSecurity = lazyWithRetry(() => import("./Componets/CybersecurityWebSecurity"));
const CybersecurityOWASPTop10 = lazyWithRetry(() => import("./Componets/CybersecurityOWASPTop10"));
const CybersecurityAuthAPISecurity = lazyWithRetry(() => import("./Componets/CybersecurityAuthAPISecurity"));
const CybersecuritySecureCodeReview = lazyWithRetry(() => import("./Componets/CybersecuritySecureCodeReview"));
const CybersecurityWirelessSecurity = lazyWithRetry(() => import("./Componets/CybersecurityWirelessSecurity"));
const CybersecurityCloudSecurity = lazyWithRetry(() => import("./Componets/CybersecurityCloudSecurity"));
const CybersecurityMalwareAnalysis = lazyWithRetry(() => import("./Componets/CybersecurityMalwareAnalysis"));
const CybersecuritySOCSIEM = lazyWithRetry(() => import("./Componets/CybersecuritySOCSIEM"));
const CybersecurityPentestPlanning = lazyWithRetry(() => import("./Componets/CybersecurityPentestPlanning"));
const CybersecurityRedBluePurple = lazyWithRetry(() => import("./Componets/CybersecurityRedBluePurple"));
const CybersecurityPentestReports = lazyWithRetry(() => import("./Componets/CybersecurityPentestReports"));
const CybersecurityFinalCapstone = lazyWithRetry(() => import("./Componets/CybersecurityFinalCapstone"));

const SystemDesignIntro = lazyWithRetry(() => import("./Componets/SystemDesignIntro"));
const SystemDesignRequirements = lazyWithRetry(() => import("./Componets/SystemDesignRequirements"));
const SystemDesignNetworking = lazyWithRetry(() => import("./Componets/SystemDesignNetworking"));
const SystemDesignArchitecture = lazyWithRetry(() => import("./Componets/SystemDesignArchitecture"));
const SystemDesignDatabases = lazyWithRetry(() => import("./Componets/SystemDesignDatabases"));
const SystemDesignCaching = lazyWithRetry(() => import("./Componets/SystemDesignCaching"));
const SystemDesignReplication = lazyWithRetry(() => import("./Componets/SystemDesignReplication"));
const SystemDesignStorage = lazyWithRetry(() => import("./Componets/SystemDesignStorage"));
const AIFoundations = lazyWithRetry(() => import("./Componets/AIFoundations"));
const AIMathematics = lazyWithRetry(() => import("./Componets/AIMathematics"));
const AIMachineLearning = lazyWithRetry(() => import("./Componets/AIMachineLearning"));
const AIDeepLearning = lazyWithRetry(() => import("./Componets/AIDeepLearning"));
const AINaturalLanguageProcessing = lazyWithRetry(() => import("./Componets/AINaturalLanguageProcessing"));
const AITransformerArchitecture = lazyWithRetry(() => import("./Componets/AITransformerArchitecture"));
const AILargeLanguageModels = lazyWithRetry(() => import("./Componets/AILargeLanguageModels"));
const AILlmFineTuning = lazyWithRetry(() => import("./Componets/AILlmFineTuning"));
const AILlmPromptEngineering = lazyWithRetry(() => import("./Componets/AILlmPromptEngineering"));
const AIVectorDatabases = lazyWithRetry(() => import("./Componets/AIVectorDatabases"));
const AIRagEngineering = lazyWithRetry(() => import("./Componets/AIRagEngineering"));
const AIMultimodal = lazyWithRetry(() => import("./Componets/AIMultimodal"));
const AIAgents = lazyWithRetry(() => import("./Componets/AIAgents"));
const AIMultiAgent = lazyWithRetry(() => import("./Componets/AIMultiAgent"));
const AIGraphRag = lazyWithRetry(() => import("./Componets/AIGraphRag"));
const AIEvaluationSafety = lazyWithRetry(() => import("./Componets/AIEvaluationSafety"));
const AIInferenceServing = lazyWithRetry(() => import("./Componets/AIInferenceServing"));
const AIBackendEngineering = lazyWithRetry(() => import("./Componets/AIBackendEngineering"));
const AIMlopsDeployment = lazyWithRetry(() => import("./Componets/AIMlopsDeployment"));
const AIScalabilityOptimization = lazyWithRetry(() => import("./Componets/AIScalabilityOptimization"));
const AIFineTuningDomain = lazyWithRetry(() => import("./Componets/AIFineTuningDomain"));
const AIScratchLlm = lazyWithRetry(() => import("./Componets/AIScratchLlm"));
const AISystemDesign = lazyWithRetry(() => import("./Componets/AISystemDesign"));
const AIFinalCapstone = lazyWithRetry(() => import("./Componets/AIFinalCapstone"));
const SystemDesignDistributedSystems = lazyWithRetry(() => import("./Componets/SystemDesignDistributedSystems"));
const SystemDesignConsistency = lazyWithRetry(() => import("./Componets/SystemDesignConsistency"));
const SystemDesignConsensus = lazyWithRetry(() => import("./Componets/SystemDesignConsensus"));
const SystemDesignMessaging = lazyWithRetry(() => import("./Componets/SystemDesignMessaging"));
const SystemDesignTransactions = lazyWithRetry(() => import("./Componets/SystemDesignTransactions"));
const SystemDesignTraffic = lazyWithRetry(() => import("./Componets/SystemDesignTraffic"));
const SystemDesignScalability = lazyWithRetry(() => import("./Componets/SystemDesignScalability"));
const SystemDesignMultiRegion = lazyWithRetry(() => import("./Componets/SystemDesignMultiRegion"));
const SystemDesignReliability = lazyWithRetry(() => import("./Componets/SystemDesignReliability"));
const SystemDesignSecurity = lazyWithRetry(() => import("./Componets/SystemDesignSecurity"));
const SystemDesignRealtime = lazyWithRetry(() => import("./Componets/SystemDesignRealtime"));
const SystemDesignSearch = lazyWithRetry(() => import("./Componets/SystemDesignSearch"));
const SystemDesignAIServing = lazyWithRetry(() => import("./Componets/SystemDesignAIServing"));
const SystemDesignCaseStudies = lazyWithRetry(() => import("./Componets/SystemDesignCaseStudies"));
const SystemDesignAdvancedCaseStudies = lazyWithRetry(() => import("./Componets/SystemDesignAdvancedCaseStudies"));
const SystemDesignCapstone = lazyWithRetry(() => import("./Componets/SystemDesignCapstone"));
const CloudComputing = lazyWithRetry(() => import("./Componets/CloudComputing"));
const CloudNetworking = lazyWithRetry(() => import("./Componets/CloudNetworking"));
const CloudCompute = lazyWithRetry(() => import("./Componets/CloudCompute"));
const CloudStorage = lazyWithRetry(() => import("./Componets/CloudStorage"));
const CloudDatabases = lazyWithRetry(() => import("./Componets/CloudDatabases"));
const CloudArchitecture = lazyWithRetry(() => import("./Componets/CloudArchitecture"));
const CloudAWS = lazyWithRetry(() => import("./Componets/CloudAWS"));
const CloudAzure = lazyWithRetry(() => import("./Componets/CloudAzure"));
const CloudGCP = lazyWithRetry(() => import("./Componets/CloudGCP"));
const CloudMultiCloud = lazyWithRetry(() => import("./Componets/CloudMultiCloud"));
const CloudSecurity = lazyWithRetry(() => import("./Componets/CloudSecurity"));
const CloudEconomics = lazyWithRetry(() => import("./Componets/CloudEconomics"));
const CloudAdvanced = lazyWithRetry(() => import("./Componets/CloudAdvanced"));
const DevOpsLinux = lazyWithRetry(() => import("./Componets/DevOpsLinux"));
const DevOpsGit = lazyWithRetry(() => import("./Componets/DevOpsGit"));
const DevOpsDocker = lazyWithRetry(() => import("./Componets/DevOpsDocker"));
const DevOpsK8s = lazyWithRetry(() => import("./Componets/DevOpsK8s"));
const DevOpsIaC = lazyWithRetry(() => import("./Componets/DevOpsIaC"));
const DevOpsCICD = lazyWithRetry(() => import("./Componets/DevOpsCICD"));
const DevOpsDeployment = lazyWithRetry(() => import("./Componets/DevOpsDeployment"));
const DevOpsSRE = lazyWithRetry(() => import("./Componets/DevOpsSRE"));
const DevOpsReliability = lazyWithRetry(() => import("./Componets/DevOpsReliability"));
const DevOpsSecOps = lazyWithRetry(() => import("./Componets/DevOpsSecOps"));
const DevOpsPlatform = lazyWithRetry(() => import("./Componets/DevOpsPlatform"));
const DevOpsCapstone = lazyWithRetry(() => import("./Componets/DevOpsCapstone"));
const BlockchainIntro = lazyWithRetry(() => import("./Componets/BlockchainIntro"));
const BlockchainCryptography = lazyWithRetry(() => import("./Componets/BlockchainCryptography"));
const BlockchainConsensus = lazyWithRetry(() => import("./Componets/BlockchainConsensus"));
const BlockchainBitcoin = lazyWithRetry(() => import("./Componets/BlockchainBitcoin"));
const BlockchainEthereum = lazyWithRetry(() => import("./Componets/BlockchainEthereum"));
const BlockchainEVM = lazyWithRetry(() => import("./Componets/BlockchainEVM"));
const BlockchainSolidity = lazyWithRetry(() => import("./Componets/BlockchainSolidity"));
const BlockchainAdvancedSolidity = lazyWithRetry(() => import("./Componets/BlockchainAdvancedSolidity"));
const BlockchainArchitecture = lazyWithRetry(() => import("./Componets/BlockchainArchitecture"));
const BlockchainTesting = lazyWithRetry(() => import("./Componets/BlockchainTesting"));
const BlockchainWallets = lazyWithRetry(() => import("./Componets/BlockchainWallets"));
const BlockchainTokens = lazyWithRetry(() => import("./Componets/BlockchainTokens"));
const BlockchainWeb3Libraries = lazyWithRetry(() => import("./Componets/BlockchainWeb3Libraries"));
const BlockchainDAppDevelopment = lazyWithRetry(() => import("./Componets/BlockchainDAppDevelopment"));
const BlockchainStorageIPFS = lazyWithRetry(() => import("./Componets/BlockchainStorageIPFS"));
const BlockchainDeFiProtocols = lazyWithRetry(() => import("./Componets/BlockchainDeFiProtocols"));
const BlockchainDEXLending = lazyWithRetry(() => import("./Componets/BlockchainDEXLending"));
const BlockchainSecurityAuditing = lazyWithRetry(() => import("./Componets/BlockchainSecurityAuditing"));
const BlockchainLayer2Scaling = lazyWithRetry(() => import("./Componets/BlockchainLayer2Scaling"));
const BlockchainOraclesChainlink = lazyWithRetry(() => import("./Componets/BlockchainOraclesChainlink"));
const BlockchainDAOsGovernance = lazyWithRetry(() => import("./Componets/BlockchainDAOsGovernance"));
const BlockchainHyperledgerFabric = lazyWithRetry(() => import("./Componets/BlockchainHyperledgerFabric"));
const BlockchainSolanaRust = lazyWithRetry(() => import("./Componets/BlockchainSolanaRust"));
const BlockchainFinalCapstone = lazyWithRetry(() => import("./Componets/BlockchainFinalCapstone"));
const BackendFoundations = lazyWithRetry(() => import("./Componets/BackendFoundations"));
const BackendHttpApiDesign = lazyWithRetry(() => import("./Componets/BackendHttpApiDesign"));
const BackendSpringBoot = lazyWithRetry(() => import("./Componets/BackendSpringBoot"));
const BackendDatabasePersistence = lazyWithRetry(() => import("./Componets/BackendDatabasePersistence"));
const BackendAuthSecurity = lazyWithRetry(() => import("./Componets/BackendAuthSecurity"));
const BackendValidationReliability = lazyWithRetry(() => import("./Componets/BackendValidationReliability"));
const BackendCachingAsync = lazyWithRetry(() => import("./Componets/BackendCachingAsync"));
const BackendTestingQuality = lazyWithRetry(() => import("./Componets/BackendTestingQuality"));
const BackendApiSecurity = lazyWithRetry(() => import("./Componets/BackendApiSecurity"));
const BackendProductionObservability = lazyWithRetry(() => import("./Componets/BackendProductionObservability"));
const BackendCapstone = lazyWithRetry(() => import("./Componets/BackendCapstone"));
const FrontendWebArchitecture = lazyWithRetry(() => import("./Componets/FrontendWebArchitecture"));
const FrontendSemanticHtml = lazyWithRetry(() => import("./Componets/FrontendSemanticHtml"));
const FrontendCssEngineering = lazyWithRetry(() => import("./Componets/FrontendCssEngineering"));
const FrontendResponsiveUi = lazyWithRetry(() => import("./Componets/FrontendResponsiveUi"));
const FrontendModernJs = lazyWithRetry(() => import("./Componets/FrontendModernJs"));
const FrontendBrowserAsync = lazyWithRetry(() => import("./Componets/FrontendBrowserAsync"));
const FrontendTypeScript = lazyWithRetry(() => import("./Componets/FrontendTypeScript"));
const FrontendReactFundamentals = lazyWithRetry(() => import("./Componets/FrontendReactFundamentals"));
const FrontendAdvancedReact = lazyWithRetry(() => import("./Componets/FrontendAdvancedReact"));
const FrontendDataEngineering = lazyWithRetry(() => import("./Componets/FrontendDataEngineering"));
const FrontendNextjsArchitecture = lazyWithRetry(() => import("./Componets/FrontendNextjsArchitecture"));
const FrontendTestingQuality = lazyWithRetry(() => import("./Componets/FrontendTestingQuality"));
const FrontendPerfSecuritySeo = lazyWithRetry(() => import("./Componets/FrontendPerfSecuritySeo"));
const FrontendProductionCapstone = lazyWithRetry(() => import("./Componets/FrontendProductionCapstone"));
const DataAnalyticsIntro = lazyWithRetry(() => import("./Componets/DataAnalyticsIntro"));
const DataScienceIntro = lazyWithRetry(() => import("./Componets/DataScienceIntro"));
const DataScienceDataQuality = lazyWithRetry(() => import("./Componets/DataScienceDataQuality"));
const DataScienceEda = lazyWithRetry(() => import("./Componets/DataScienceEda"));
const DataScienceVisualization = lazyWithRetry(() => import("./Componets/DataScienceVisualization"));
const DataScienceProbability = lazyWithRetry(() => import("./Componets/DataScienceProbability"));
const DataScienceDistributions = lazyWithRetry(() => import("./Componets/DataScienceDistributions"));
const DataScienceSampling = lazyWithRetry(() => import("./Componets/DataScienceSampling"));
const DataScienceHypothesis = lazyWithRetry(() => import("./Componets/DataScienceHypothesis"));
const DataScienceExperimentalDesign = lazyWithRetry(() => import("./Componets/DataScienceExperimentalDesign"));
const DataScienceCausalInference = lazyWithRetry(() => import("./Componets/DataScienceCausalInference"));
const DataScienceRegression = lazyWithRetry(() => import("./Componets/DataScienceRegression"));
const DataScienceNonparametric = lazyWithRetry(() => import("./Componets/DataScienceNonparametric"));
const DataScienceMultivariate = lazyWithRetry(() => import("./Componets/DataScienceMultivariate"));
const DataScienceTimeSeries = lazyWithRetry(() => import("./Componets/DataScienceTimeSeries"));
const DataScienceBayesian = lazyWithRetry(() => import("./Componets/DataScienceBayesian"));
const DataScienceMonteCarlo = lazyWithRetry(() => import("./Componets/DataScienceMonteCarlo"));
const DataAnalyticsMetricsKpis = lazyWithRetry(() => import("./Componets/DataAnalyticsMetricsKpis"));
const DataAnalyticsDataSources = lazyWithRetry(() => import("./Componets/DataAnalyticsDataSources"));
const DataAnalyticsGovernanceEthics = lazyWithRetry(() => import("./Componets/DataAnalyticsGovernanceEthics"));
const DataAnalyticsExcel = lazyWithRetry(() => import("./Componets/DataAnalyticsExcel"));
const DataAnalyticsAdvancedExcel = lazyWithRetry(() => import("./Componets/DataAnalyticsAdvancedExcel"));
const DataAnalyticsStatistics = lazyWithRetry(() => import("./Componets/DataAnalyticsStatistics"));
const DataAnalyticsInference = lazyWithRetry(() => import("./Componets/DataAnalyticsInference"));
const DataAnalyticsSqlFundamentals = lazyWithRetry(() => import("./Componets/DataAnalyticsSqlFundamentals"));
const DataAnalyticsSqlJoins = lazyWithRetry(() => import("./Componets/DataAnalyticsSqlJoins"));
const DataAnalyticsAdvancedSql = lazyWithRetry(() => import("./Componets/DataAnalyticsAdvancedSql"));
const DataAnalyticsPythonEssentials = lazyWithRetry(() => import("./Componets/DataAnalyticsPythonEssentials"));
const DataAnalyticsNumpyPandas = lazyWithRetry(() => import("./Componets/DataAnalyticsNumpyPandas"));
const DataAnalyticsEdaVisualization = lazyWithRetry(() => import("./Componets/DataAnalyticsEdaVisualization"));
const DataAnalyticsForecasting = lazyWithRetry(() => import("./Componets/DataAnalyticsForecasting"));
const DataAnalyticsBiArchitecture = lazyWithRetry(() => import("./Componets/DataAnalyticsBiArchitecture"));
const DataAnalyticsDimensionalModeling = lazyWithRetry(() => import("./Componets/DataAnalyticsDimensionalModeling"));
const DataAnalyticsPowerQuery = lazyWithRetry(() => import("./Componets/DataAnalyticsPowerQuery"));
const DataAnalyticsPowerBiFundamentals = lazyWithRetry(() => import("./Componets/DataAnalyticsPowerBiFundamentals"));
const DataAnalyticsPowerBiModeling = lazyWithRetry(() => import("./Componets/DataAnalyticsPowerBiModeling"));
const DataAnalyticsDaxFundamentals = lazyWithRetry(() => import("./Componets/DataAnalyticsDaxFundamentals"));
const DataAnalyticsAdvancedDax = lazyWithRetry(() => import("./Componets/DataAnalyticsAdvancedDax"));
const DataAnalyticsPowerBiVisualization = lazyWithRetry(() => import("./Componets/DataAnalyticsPowerBiVisualization"));
const DataAnalyticsPowerBiService = lazyWithRetry(() => import("./Componets/DataAnalyticsPowerBiService"));
const DataAnalyticsTableauBi = lazyWithRetry(() => import("./Componets/DataAnalyticsTableauBi"));
const DataAnalyticsIndustryAnalytics = lazyWithRetry(() => import("./Componets/DataAnalyticsIndustryAnalytics"));
const DataAnalyticsDecisionIntelligence = lazyWithRetry(() => import("./Componets/DataAnalyticsDecisionIntelligence"));
const DataAnalyticsCapstonePortfolio = lazyWithRetry(() => import("./Componets/DataAnalyticsCapstonePortfolio"));
const MachineLearningIntro = lazyWithRetry(() => import("./Componets/MachineLearningIntro"));
const MachineLearningNumpy = lazyWithRetry(() => import("./Componets/MachineLearningNumpy"));
const MachineLearningPandas = lazyWithRetry(() => import("./Componets/MachineLearningPandas"));
const MachineLearningEda = lazyWithRetry(() => import("./Componets/MachineLearningEda"));
const MachineLearningRegression = lazyWithRetry(() => import("./Componets/MachineLearningRegression"));
const MachineLearningAdvancedRegression = lazyWithRetry(() => import("./Componets/MachineLearningAdvancedRegression"));
const MachineLearningClassification = lazyWithRetry(() => import("./Componets/MachineLearningClassification"));
const MachineLearningDecisionTrees = lazyWithRetry(() => import("./Componets/MachineLearningDecisionTrees"));
const MachineLearningEnsemble = lazyWithRetry(() => import("./Componets/MachineLearningEnsemble"));
const MachineLearningSVM = lazyWithRetry(() => import("./Componets/MachineLearningSVM"));
const MachineLearningKNNNaiveBayes = lazyWithRetry(() => import("./Componets/MachineLearningKNNNaiveBayes"));
const MachineLearningModelEvaluation = lazyWithRetry(() => import("./Componets/MachineLearningModelEvaluation"));
const MachineLearningFeatureEngineering = lazyWithRetry(() => import("./Componets/MachineLearningFeatureEngineering"));
const MachineLearningPipelines = lazyWithRetry(() => import("./Componets/MachineLearningPipelines"));
const MachineLearningClustering = lazyWithRetry(() => import("./Componets/MachineLearningClustering"));
const MachineLearningDimensionalityReduction = lazyWithRetry(() => import("./Componets/MachineLearningDimensionalityReduction"));
const MachineLearningAnomalyDetection = lazyWithRetry(() => import("./Componets/MachineLearningAnomalyDetection"));
const MachineLearningRecommendationSystems = lazyWithRetry(() => import("./Componets/MachineLearningRecommendationSystems"));
const MachineLearningTimeSeries = lazyWithRetry(() => import("./Componets/MachineLearningTimeSeries"));
const MachineLearningProbabilisticML = lazyWithRetry(() => import("./Componets/MachineLearningProbabilisticML"));
const MachineLearningStatisticalLearning = lazyWithRetry(() => import("./Componets/MachineLearningStatisticalLearning"));
const MachineLearningHyperparameterXAI = lazyWithRetry(() => import("./Componets/MachineLearningHyperparameterXAI"));
const MachineLearningRealWorldCaseStudies = lazyWithRetry(() => import("./Componets/MachineLearningRealWorldCaseStudies"));
const MachineLearningFinalCapstone = lazyWithRetry(() => import("./Componets/MachineLearningFinalCapstone"));
const DataEngineeringIntro = lazyWithRetry(() => import("./Componets/DataEngineeringIntro"));
const DataEngineeringPython = lazyWithRetry(() => import("./Componets/DataEngineeringPython"));
const DataEngineeringSql = lazyWithRetry(() => import("./Componets/DataEngineeringSql"));
const DataEngineeringModeling = lazyWithRetry(() => import("./Componets/DataEngineeringModeling"));
const DataEngineeringInternals = lazyWithRetry(() => import("./Componets/DataEngineeringInternals"));
const DataEngineeringFormats = lazyWithRetry(() => import("./Componets/DataEngineeringFormats"));
const DataEngineeringWarehousing = lazyWithRetry(() => import("./Componets/DataEngineeringWarehousing"));
const DataEngineeringLakehouse = lazyWithRetry(() => import("./Componets/DataEngineeringLakehouse"));
const DataEngineeringIngestion = lazyWithRetry(() => import("./Componets/DataEngineeringIngestion"));
const DataEngineeringEtlBatch = lazyWithRetry(() => import("./Componets/DataEngineeringEtlBatch"));
const DataEngineeringSpark = lazyWithRetry(() => import("./Componets/DataEngineeringSpark"));
const DataEngineeringAirflow = lazyWithRetry(() => import("./Componets/DataEngineeringAirflow"));
const DataEngineeringDbt = lazyWithRetry(() => import("./Componets/DataEngineeringDbt"));
const DataEngineeringQuality = lazyWithRetry(() => import("./Componets/DataEngineeringQuality"));
const DataEngineeringDistributed = lazyWithRetry(() => import("./Componets/DataEngineeringDistributed"));
const DataEngineeringKafka = lazyWithRetry(() => import("./Componets/DataEngineeringKafka"));
const DataEngineeringStreamProcessing = lazyWithRetry(() => import("./Componets/DataEngineeringStreamProcessing"));
const DataEngineeringCloud = lazyWithRetry(() => import("./Componets/DataEngineeringCloud"));
const DataEngineeringDataOps = lazyWithRetry(() => import("./Componets/DataEngineeringDataOps"));
const DataEngineeringSecurity = lazyWithRetry(() => import("./Componets/DataEngineeringSecurity"));
const DataEngineeringReliability = lazyWithRetry(() => import("./Componets/DataEngineeringReliability"));
const DataEngineeringDataProducts = lazyWithRetry(() => import("./Componets/DataEngineeringDataProducts"));
const DataEngineeringSystemDesign = lazyWithRetry(() => import("./Componets/DataEngineeringSystemDesign"));
import { NavigationProvider } from "./utils/navigation";
import AppErrorBoundary from "./Componets/AppErrorBoundary";
import SeoManager from "./Componets/SeoManager";
import CookieConsentBanner from "./Componets/CookieConsentBanner";
import ContentExperienceShell from "./Componets/ContentExperienceShell";
import GlobalLessonHeader from "./Componets/GlobalLessonHeader";
const TrackOverview = lazyWithRetry(() => import("./Pages/TrackOverview"));
import ProtectedRoute from "./Componets/ProtectedRoute";
import PublicOnlyRoute from "./Componets/PublicOnlyRoute";
import { FeedbackProvider } from "./context/FeedbackContext";
import FeedbackFloatingButton from "./Componets/FeedbackFloatingButton";
import FeedbackModal from "./Componets/FeedbackModal";

const GLOBAL_COMPANY_SLUGS = new Set([
  "google",
  "amazon",
  "microsoft",
  "meta",
  "apple",
  "netflix",
  "nvidia",
  "adobe",
  "oracle",
  "salesforce",
  "ibm",
  "uber",
  "atlassian",
  "cisco",
  "intel",
]);

function resolveInterviewSeoElement(entry) {
  if (entry.moduleId) return <CuratedModulesSeoPage />;
  if (entry.group === "core") return <CoreTracksSeoPage />;
  if (entry.group === "programming") return <ProgrammingSeoPage />;
  if (entry.group === "frontend" || entry.group === "backend") return <FrontendBackendSeoPage />;
  if (entry.group === "database" || entry.group === "testing" || entry.group === "mobile") {
    return <DbQaMobileSeoPage />;
  }
  if (entry.group === "specializations" || entry.group === "general") return <SpecGeneralSeoPage />;
  if (entry.group === "companies") {
    return GLOBAL_COMPANY_SLUGS.has(entry.slug) ? (
      <CompaniesGlobalSeoPage />
    ) : (
      <CompaniesIndianSeoPage />
    );
  }
  return <CoreTracksSeoPage />;
}

function App() {
  return (
    <AppErrorBoundary>
      <SmartBrowserRouter>
        <ScrollToTop />
        <SeoManager />
        <CookieConsentBanner />
        <AuthProvider>
        <NavigationProvider>
          <FeedbackProvider>
          <GlobalLessonHeader />
          <React.Suspense fallback={<ModuleLoadingSkeleton />}>
            <Routes>
            {/* LANDING PAGE */}
            <Route path="/" element={<Landingpage />} />

            {/* DASHBOARD ROUTE (PROTECTED: AUTHENTICATION REQUIRED) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* AUTHENTICATION ROUTES (PUBLIC ONLY: REDIRECT TO DASHBOARD IF AUTHENTICATED) */}
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <Login />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <Register />
                </PublicOnlyRoute>
              }
            />
            <Route path="/signin" element={<Navigate to="/login" replace />} />
            <Route path="/signup" element={<Navigate to="/register" replace />} />

            {/* LEGAL & POLICY ROUTES */}
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
            <Route path="/terms" element={<Navigate to="/terms-of-service" replace />} />

            {/* LEARNING MAIN PAGE & SEO ALIAS */}
            <Route path="/learning" element={<Learning />} />
            <Route path="/learn" element={<Navigate to="/learning" replace />} />

            {/* OPERATING SYSTEMS MASTER COURSE */}
            <Route path="/learning/os" element={<OSIntro />} />
            <Route path="/learning/os/intro" element={<Navigate to="/learning/os" replace />} />
            <Route path="/learning/operating-systems" element={<Navigate to="/learning/os" replace />} />
            <Route path="/learning/operating-systems/intro" element={<Navigate to="/learning/os" replace />} />
            <Route path="/learning/os/module-1" element={<Navigate to="/learning/os" replace />} />
            <Route path="/learning/os/architecture" element={<OSArchitecture />} />
            <Route path="/learning/os/module-2" element={<Navigate to="/learning/os/architecture" replace />} />
            <Route path="/learning/os/systems-programming" element={<OSSystemsProgramming />} />
            <Route path="/learning/os/c-programming" element={<Navigate to="/learning/os/systems-programming" replace />} />
            <Route path="/learning/os/module-3" element={<Navigate to="/learning/os/systems-programming" replace />} />
            <Route path="/learning/os/syscalls" element={<OSSyscalls />} />
            <Route path="/learning/os/system-calls" element={<Navigate to="/learning/os/syscalls" replace />} />
            <Route path="/learning/os/module-4" element={<Navigate to="/learning/os/syscalls" replace />} />
            <Route path="/learning/os/processes" element={<OSProcessLifecycle />} />
            <Route path="/learning/os/process-lifecycle" element={<Navigate to="/learning/os/processes" replace />} />
            <Route path="/learning/os/module-5" element={<Navigate to="/learning/os/processes" replace />} />
            <Route path="/learning/os/scheduling" element={<OSScheduling />} />
            <Route path="/learning/os/cpu-scheduling" element={<Navigate to="/learning/os/scheduling" replace />} />
            <Route path="/learning/os/module-6" element={<Navigate to="/learning/os/scheduling" replace />} />
            <Route path="/learning/os/threads" element={<OSThreads />} />
            <Route path="/learning/os/multithreading" element={<Navigate to="/learning/os/threads" replace />} />
            <Route path="/learning/os/module-7" element={<Navigate to="/learning/os/threads" replace />} />
            <Route path="/learning/os/concurrency" element={<OSConcurrency />} />
            <Route path="/learning/os/synchronization" element={<Navigate to="/learning/os/concurrency" replace />} />
            <Route path="/learning/os/deadlocks" element={<Navigate to="/learning/os/concurrency" replace />} />
            <Route path="/learning/os/module-8" element={<Navigate to="/learning/os/concurrency" replace />} />
            <Route path="/learning/os/memory" element={<OSMemory />} />
            <Route path="/learning/os/memory-allocation" element={<Navigate to="/learning/os/memory" replace />} />
            <Route path="/learning/os/module-9" element={<Navigate to="/learning/os/memory" replace />} />
            <Route path="/learning/os/virtual-memory" element={<OSVirtualMemory />} />
            <Route path="/learning/os/paging" element={<Navigate to="/learning/os/virtual-memory" replace />} />
            <Route path="/learning/os/module-10" element={<Navigate to="/learning/os/virtual-memory" replace />} />
            <Route path="/learning/os/demand-paging" element={<OSDemandPaging />} />
            <Route path="/learning/os/page-replacement" element={<Navigate to="/learning/os/demand-paging" replace />} />
            <Route path="/learning/os/module-11" element={<Navigate to="/learning/os/demand-paging" replace />} />
            <Route path="/learning/os/virtualization" element={<OSVirtualization />} />
            <Route path="/learning/os/containers" element={<Navigate to="/learning/os/virtualization" replace />} />
            <Route path="/learning/os/advanced-memory" element={<Navigate to="/learning/os/virtualization" replace />} />
            <Route path="/learning/os/module-12" element={<Navigate to="/learning/os/virtualization" replace />} />
            <Route path="/learning/os/filesystems" element={<OSFilesystems />} />
            <Route path="/learning/os/storage-architecture" element={<Navigate to="/learning/os/filesystems" replace />} />
            <Route path="/learning/os/module-13" element={<Navigate to="/learning/os/filesystems" replace />} />
            <Route path="/learning/os/storage" element={<OSStorage />} />
            <Route path="/learning/os/disk-scheduling" element={<Navigate to="/learning/os/storage" replace />} />
            <Route path="/learning/os/module-14" element={<Navigate to="/learning/os/storage" replace />} />
            <Route path="/learning/os/ipc" element={<OSIPC />} />
            <Route path="/learning/os/pipes" element={<Navigate to="/learning/os/ipc" replace />} />
            <Route path="/learning/os/shared-memory" element={<Navigate to="/learning/os/ipc" replace />} />
            <Route path="/learning/os/signals" element={<Navigate to="/learning/os/ipc" replace />} />
            <Route path="/learning/os/module-15" element={<Navigate to="/learning/os/ipc" replace />} />
            <Route path="/learning/os/crash-consistency" element={<OSCrashConsistency />} />
            <Route path="/learning/os/durability" element={<Navigate to="/learning/os/crash-consistency" replace />} />
            <Route path="/learning/os/fsync" element={<Navigate to="/learning/os/crash-consistency" replace />} />
            <Route path="/learning/os/module-16" element={<Navigate to="/learning/os/crash-consistency" replace />} />
            <Route path="/learning/os/kernel-architecture" element={<OSKernelArchitecture />} />
            <Route path="/learning/os/kernel" element={<Navigate to="/learning/os/kernel-architecture" replace />} />
            <Route path="/learning/os/xv6" element={<Navigate to="/learning/os/kernel-architecture" replace />} />
            <Route path="/learning/os/module-17" element={<Navigate to="/learning/os/kernel-architecture" replace />} />
            <Route path="/learning/os/diagnostics" element={<OSPerformanceDiagnostics />} />
            <Route path="/learning/os/performance" element={<Navigate to="/learning/os/diagnostics" replace />} />
            <Route path="/learning/os/linux-internals" element={<Navigate to="/learning/os/diagnostics" replace />} />
            <Route path="/learning/os/module-18" element={<Navigate to="/learning/os/diagnostics" replace />} />
            <Route path="/learning/os/networking" element={<OSNetworking />} />
            <Route path="/learning/os/network-io" element={<Navigate to="/learning/os/networking" replace />} />
            <Route path="/learning/os/sockets" element={<Navigate to="/learning/os/networking" replace />} />
            <Route path="/learning/os/module-19" element={<Navigate to="/learning/os/networking" replace />} />
            <Route path="/learning/os/security" element={<OSSecurity />} />
            <Route path="/learning/os/isolation" element={<Navigate to="/learning/os/security" replace />} />
            <Route path="/learning/os/reliability" element={<Navigate to="/learning/os/security" replace />} />
            <Route path="/learning/os/module-20" element={<Navigate to="/learning/os/security" replace />} />
            <Route path="/learning/os/advanced-sync" element={<OSAdvancedSync />} />
            <Route path="/learning/os/multiprocessor" element={<Navigate to="/learning/os/advanced-sync" replace />} />
            <Route path="/learning/os/lock-free" element={<Navigate to="/learning/os/advanced-sync" replace />} />
            <Route path="/learning/os/module-21" element={<Navigate to="/learning/os/advanced-sync" replace />} />
            <Route path="/learning/os/design-testing" element={<Navigate to="/learning/os/testing" replace />} />
            <Route path="/learning/os/testing" element={<OSDesignTesting />} />
            <Route path="/learning/os/failure-analysis" element={<Navigate to="/learning/os/testing" replace />} />
            <Route path="/learning/os/distributed" element={<Navigate to="/learning/os/testing" replace />} />
            <Route path="/learning/os/module-22" element={<Navigate to="/learning/os/testing" replace />} />
            <Route path="/learning/os/capstone" element={<OSCapstone />} />
            <Route path="/learning/os/xv6-capstone" element={<Navigate to="/learning/os/capstone" replace />} />
            <Route path="/learning/os/module-23" element={<Navigate to="/learning/os/capstone" replace />} />
            <Route path="/learning/os/final-capstone" element={<OSFinalCapstone />} />
            <Route path="/learning/os/capstone-lab" element={<Navigate to="/learning/os/final-capstone" replace />} />
            <Route path="/learning/os/module-24" element={<Navigate to="/learning/os/final-capstone" replace />} />
            <Route path="/learn/os" element={<Navigate to="/learning/os" replace />} />
            <Route path="/learn/os/architecture" element={<Navigate to="/learning/os/architecture" replace />} />
            <Route path="/learn/os/systems-programming" element={<Navigate to="/learning/os/systems-programming" replace />} />
            <Route path="/learn/os/c-programming" element={<Navigate to="/learning/os/systems-programming" replace />} />
            <Route path="/learn/os/syscalls" element={<Navigate to="/learning/os/syscalls" replace />} />
            <Route path="/learn/os/processes" element={<Navigate to="/learning/os/processes" replace />} />
            <Route path="/learn/os/process-lifecycle" element={<Navigate to="/learning/os/processes" replace />} />
            <Route path="/learn/os/scheduling" element={<Navigate to="/learning/os/scheduling" replace />} />
            <Route path="/learn/os/cpu-scheduling" element={<Navigate to="/learning/os/scheduling" replace />} />
            <Route path="/learn/os/threads" element={<Navigate to="/learning/os/threads" replace />} />
            <Route path="/learn/os/multithreading" element={<Navigate to="/learning/os/threads" replace />} />
            <Route path="/learn/os/concurrency" element={<Navigate to="/learning/os/concurrency" replace />} />
            <Route path="/learn/os/synchronization" element={<Navigate to="/learning/os/concurrency" replace />} />
            <Route path="/learn/os/memory" element={<Navigate to="/learning/os/memory" replace />} />
            <Route path="/learn/os/memory-allocation" element={<Navigate to="/learning/os/memory" replace />} />
            <Route path="/learn/os/virtual-memory" element={<Navigate to="/learning/os/virtual-memory" replace />} />
            <Route path="/learn/os/paging" element={<Navigate to="/learning/os/virtual-memory" replace />} />
            <Route path="/learn/os/demand-paging" element={<Navigate to="/learning/os/demand-paging" replace />} />
            <Route path="/learn/os/page-replacement" element={<Navigate to="/learning/os/demand-paging" replace />} />
            <Route path="/learn/os/virtualization" element={<Navigate to="/learning/os/virtualization" replace />} />
            <Route path="/learn/os/containers" element={<Navigate to="/learning/os/virtualization" replace />} />
            <Route path="/learn/os/filesystems" element={<Navigate to="/learning/os/filesystems" replace />} />
            <Route path="/learn/os/storage-architecture" element={<Navigate to="/learning/os/filesystems" replace />} />
            <Route path="/learn/os/storage" element={<Navigate to="/learning/os/storage" replace />} />
            <Route path="/learn/os/disk-scheduling" element={<Navigate to="/learning/os/storage" replace />} />
            <Route path="/learn/os/ipc" element={<Navigate to="/learning/os/ipc" replace />} />
            <Route path="/learn/os/pipes" element={<Navigate to="/learning/os/ipc" replace />} />
            <Route path="/learn/os/shared-memory" element={<Navigate to="/learning/os/ipc" replace />} />
            <Route path="/learn/os/crash-consistency" element={<Navigate to="/learning/os/crash-consistency" replace />} />
            <Route path="/learn/os/durability" element={<Navigate to="/learning/os/crash-consistency" replace />} />
            <Route path="/learn/os/kernel-architecture" element={<Navigate to="/learning/os/kernel-architecture" replace />} />
            <Route path="/learn/os/kernel" element={<Navigate to="/learning/os/kernel-architecture" replace />} />
            <Route path="/learn/os/xv6" element={<Navigate to="/learning/os/kernel-architecture" replace />} />
            <Route path="/learn/os/diagnostics" element={<Navigate to="/learning/os/diagnostics" replace />} />
            <Route path="/learn/os/performance" element={<Navigate to="/learning/os/diagnostics" replace />} />
            <Route path="/learn/os/linux-internals" element={<Navigate to="/learning/os/diagnostics" replace />} />
            <Route path="/learn/os/networking" element={<Navigate to="/learning/os/networking" replace />} />
            <Route path="/learn/os/network-io" element={<Navigate to="/learning/os/networking" replace />} />
            <Route path="/learn/os/sockets" element={<Navigate to="/learning/os/networking" replace />} />
            <Route path="/learn/os/security" element={<Navigate to="/learning/os/security" replace />} />
            <Route path="/learn/os/isolation" element={<Navigate to="/learning/os/security" replace />} />
            <Route path="/learn/os/reliability" element={<Navigate to="/learning/os/security" replace />} />
            <Route path="/learn/os/advanced-sync" element={<Navigate to="/learning/os/advanced-sync" replace />} />
            <Route path="/learn/os/multiprocessor" element={<Navigate to="/learning/os/advanced-sync" replace />} />
            <Route path="/learn/os/lock-free" element={<Navigate to="/learning/os/advanced-sync" replace />} />
            <Route path="/learn/os/design-testing" element={<Navigate to="/learning/os/testing" replace />} />
            <Route path="/learn/os/testing" element={<Navigate to="/learning/os/testing" replace />} />
            <Route path="/learn/os/failure-analysis" element={<Navigate to="/learning/os/testing" replace />} />
            <Route path="/learn/os/capstone" element={<Navigate to="/learning/os/capstone" replace />} />
            <Route path="/learn/os/xv6-capstone" element={<Navigate to="/learning/os/capstone" replace />} />
            <Route path="/learn/os/final-capstone" element={<Navigate to="/learning/os/final-capstone" replace />} />
            <Route path="/learn/os/capstone-lab" element={<Navigate to="/learning/os/final-capstone" replace />} />
            <Route path="/learn/operating-systems" element={<Navigate to="/learning/os" replace />} />

            {/* COMPUTER NETWORKS COURSE & SEO ALIAS */}
            <Route path="/learn/networks" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/learn/computer-networks" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/learn/networking" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/learning/networks" element={<NetworkIntro />} />
            <Route path="/learning/networks/intro" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/learning/networks/fundamentals" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/learning/networks/module-1" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/learning/computer-networks" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/learning/computer-networks/intro" element={<Navigate to="/learning/networks" replace />} />

            {/* COMPUTER NETWORKS — MODULE 2: NETWORK MODELS (OSI & TCP/IP) */}
            <Route path="/learning/networks/models" element={<NetworkModels />} />
            <Route path="/learning/networks/osi-tcpip" element={<Navigate to="/learning/networks/models" replace />} />
            <Route path="/learning/networks/module-2" element={<Navigate to="/learning/networks/models" replace />} />
            <Route path="/learn/networks/models" element={<Navigate to="/learning/networks/models" replace />} />
            <Route path="/learn/networks/osi-tcpip" element={<Navigate to="/learning/networks/models" replace />} />

            {/* COMPUTER NETWORKS — MODULE 3: PHYSICAL LAYER & DATA TRANSMISSION */}
            <Route path="/learning/networks/physical" element={<NetworkPhysical />} />
            <Route path="/learning/networks/transmission" element={<Navigate to="/learning/networks/physical" replace />} />
            <Route path="/learning/networks/module-3" element={<Navigate to="/learning/networks/physical" replace />} />
            <Route path="/learn/networks/physical" element={<Navigate to="/learning/networks/physical" replace />} />
            <Route path="/learn/networks/transmission" element={<Navigate to="/learning/networks/physical" replace />} />

            {/* COMPUTER NETWORKS — MODULE 4: DATA LINK LAYER & ETHERNET */}
            <Route path="/learning/networks/datalink" element={<NetworkDataLink />} />
            <Route path="/learning/networks/ethernet" element={<Navigate to="/learning/networks/datalink" replace />} />
            <Route path="/learning/networks/module-4" element={<Navigate to="/learning/networks/datalink" replace />} />
            <Route path="/learn/networks/datalink" element={<Navigate to="/learning/networks/datalink" replace />} />
            <Route path="/learn/networks/ethernet" element={<Navigate to="/learning/networks/datalink" replace />} />

            {/* COMPUTER NETWORKS — MODULE 5: IPV4 ADDRESSING & SUBNETTING */}
            <Route path="/learning/networks/ipv4" element={<NetworkIPv4 />} />
            <Route path="/learning/networks/subnetting" element={<Navigate to="/learning/networks/ipv4" replace />} />
            <Route path="/learning/networks/addressing" element={<Navigate to="/learning/networks/ipv4" replace />} />
            <Route path="/learning/networks/module-5" element={<Navigate to="/learning/networks/ipv4" replace />} />
            <Route path="/learn/networks/ipv4" element={<Navigate to="/learning/networks/ipv4" replace />} />
            <Route path="/learn/networks/subnetting" element={<Navigate to="/learning/networks/ipv4" replace />} />

            {/* COMPUTER NETWORKS — MODULE 6: IPV6 & MODERN ADDRESSING */}
            <Route path="/learning/networks/ipv6" element={<NetworkIPv6 />} />
            <Route path="/learning/networks/ipv6-addressing" element={<Navigate to="/learning/networks/ipv6" replace />} />
            <Route path="/learning/networks/slaac-ndp" element={<Navigate to="/learning/networks/ipv6" replace />} />
            <Route path="/learning/networks/module-6" element={<Navigate to="/learning/networks/ipv6" replace />} />
            <Route path="/learn/networks/ipv6" element={<Navigate to="/learning/networks/ipv6" replace />} />
            <Route path="/learn/networks/ipv6-addressing" element={<Navigate to="/learning/networks/ipv6" replace />} />

            {/* COMPUTER NETWORKS — MODULE 7: ROUTING & ROUTER ARCHITECTURE */}
            <Route path="/learning/networks/routing" element={<NetworkRouting />} />
            <Route path="/learning/networks/router-architecture" element={<Navigate to="/learning/networks/routing" replace />} />
            <Route path="/learning/networks/ospf-bgp" element={<Navigate to="/learning/networks/routing" replace />} />
            <Route path="/learning/networks/module-7" element={<Navigate to="/learning/networks/routing" replace />} />
            <Route path="/learn/networks/routing" element={<Navigate to="/learning/networks/routing" replace />} />
            <Route path="/learn/networks/router-architecture" element={<Navigate to="/learning/networks/routing" replace />} />

            {/* COMPUTER NETWORKS — MODULE 8: ICMP, ARP, DHCP & HOST CONFIGURATION */}
            <Route path="/learning/networks/config" element={<NetworkConfig />} />
            <Route path="/learning/networks/dhcp-arp" element={<Navigate to="/learning/networks/config" replace />} />
            <Route path="/learning/networks/icmp-diagnostics" element={<Navigate to="/learning/networks/config" replace />} />
            <Route path="/learning/networks/module-8" element={<Navigate to="/learning/networks/config" replace />} />
            <Route path="/learn/networks/config" element={<Navigate to="/learning/networks/config" replace />} />
            <Route path="/learn/networks/dhcp-arp" element={<Navigate to="/learning/networks/config" replace />} />

            {/* COMPUTER NETWORKS — MODULE 9: TCP — RELIABLE TRANSPORT */}
            <Route path="/learning/networks/tcp" element={<NetworkTCP />} />
            <Route path="/learning/networks/tcp-internals" element={<Navigate to="/learning/networks/tcp" replace />} />
            <Route path="/learning/networks/handshake" element={<Navigate to="/learning/networks/tcp" replace />} />
            <Route path="/learning/networks/module-9" element={<Navigate to="/learning/networks/tcp" replace />} />
            <Route path="/learn/networks/tcp" element={<Navigate to="/learning/networks/tcp" replace />} />
            <Route path="/learn/networks/tcp-internals" element={<Navigate to="/learning/networks/tcp" replace />} />

            {/* COMPUTER NETWORKS — MODULE 10: UDP, QUIC & MODERN TRANSPORT */}
            <Route path="/learning/networks/udp" element={<NetworkUDP />} />
            <Route path="/learning/networks/quic" element={<Navigate to="/learning/networks/udp" replace />} />
            <Route path="/learning/networks/modern-transport" element={<Navigate to="/learning/networks/udp" replace />} />
            <Route path="/learning/networks/http3" element={<Navigate to="/learning/networks/udp" replace />} />
            <Route path="/learning/networks/module-10" element={<Navigate to="/learning/networks/udp" replace />} />
            <Route path="/learn/networks/udp" element={<Navigate to="/learning/networks/udp" replace />} />
            <Route path="/learn/networks/quic" element={<Navigate to="/learning/networks/udp" replace />} />

            {/* COMPUTER NETWORKS — MODULE 11: DNS & INTERNET NAMING */}
            <Route path="/learning/networks/dns" element={<NetworkDNS />} />
            <Route path="/learning/networks/dns-resolution" element={<Navigate to="/learning/networks/dns" replace />} />
            <Route path="/learning/networks/domain-naming" element={<Navigate to="/learning/networks/dns" replace />} />
            <Route path="/learning/networks/doh-dot" element={<Navigate to="/learning/networks/dns" replace />} />
            <Route path="/learning/networks/module-11" element={<Navigate to="/learning/networks/dns" replace />} />
            <Route path="/learn/networks/dns" element={<Navigate to="/learning/networks/dns" replace />} />
            <Route path="/learn/networks/domain-naming" element={<Navigate to="/learning/networks/dns" replace />} />

            {/* COMPUTER NETWORKS — MODULE 12: APPLICATION PROTOCOLS & WEB NETWORKING */}
            <Route path="/learning/networks/application-layer" element={<NetworkAppLayer />} />
            <Route path="/learning/networks/http" element={<Navigate to="/learning/networks/application-layer" replace />} />
            <Route path="/learning/networks/web-protocols" element={<Navigate to="/learning/networks/application-layer" replace />} />
            <Route path="/learning/networks/module-12" element={<Navigate to="/learning/networks/application-layer" replace />} />
            <Route path="/learn/networks/application-layer" element={<Navigate to="/learning/networks/application-layer" replace />} />
            <Route path="/learn/networks/http" element={<Navigate to="/learning/networks/application-layer" replace />} />

            {/* COMPUTER NETWORKS — MODULE 13: WIRELESS, WI-FI & MOBILE NETWORKING */}
            <Route path="/learning/networks/wireless" element={<NetworkWireless />} />
            <Route path="/learning/networks/wifi" element={<Navigate to="/learning/networks/wireless" replace />} />
            <Route path="/learning/networks/mobile" element={<Navigate to="/learning/networks/wireless" replace />} />
            <Route path="/learning/networks/5g" element={<Navigate to="/learning/networks/wireless" replace />} />
            <Route path="/learning/networks/module-13" element={<Navigate to="/learning/networks/wireless" replace />} />
            <Route path="/learn/networks/wireless" element={<Navigate to="/learning/networks/wireless" replace />} />
            <Route path="/learn/networks/wifi" element={<Navigate to="/learning/networks/wireless" replace />} />

            {/* COMPUTER NETWORKS — MODULE 14: SWITCHING, VLANS & ENTERPRISE LAN DESIGN */}
            <Route path="/learning/networks/switching" element={<NetworkSwitching />} />
            <Route path="/learning/networks/vlans" element={<Navigate to="/learning/networks/switching" replace />} />
            <Route path="/learning/networks/lan-design" element={<Navigate to="/learning/networks/switching" replace />} />
            <Route path="/learning/networks/stp" element={<Navigate to="/learning/networks/switching" replace />} />
            <Route path="/learning/networks/module-14" element={<Navigate to="/learning/networks/switching" replace />} />
            <Route path="/learn/networks/switching" element={<Navigate to="/learning/networks/switching" replace />} />
            <Route path="/learn/networks/vlans" element={<Navigate to="/learning/networks/switching" replace />} />

            {/* COMPUTER NETWORKS — MODULE 15: NETWORK SERVICES, FIREWALLS & ACCESS CONTROL */}
            <Route path="/learning/networks/firewalls" element={<NetworkFirewalls />} />
            <Route path="/learning/networks/security" element={<Navigate to="/learning/networks/firewalls" replace />} />
            <Route path="/learning/networks/access-control" element={<Navigate to="/learning/networks/firewalls" replace />} />
            <Route path="/learning/networks/vpn" element={<Navigate to="/learning/networks/firewalls" replace />} />
            <Route path="/learning/networks/module-15" element={<Navigate to="/learning/networks/firewalls" replace />} />
            <Route path="/learn/networks/firewalls" element={<Navigate to="/learning/networks/firewalls" replace />} />
            <Route path="/learn/networks/security" element={<Navigate to="/learning/networks/firewalls" replace />} />

            {/* COMPUTER NETWORKS — MODULE 16: ENTERPRISE, DATA CENTER & CLOUD NETWORKING */}
            <Route path="/learning/networks/enterprise-cloud" element={<NetworkEnterpriseCloud />} />
            <Route path="/learning/networks/cloud" element={<Navigate to="/learning/networks/enterprise-cloud" replace />} />
            <Route path="/learning/networks/datacenter" element={<Navigate to="/learning/networks/enterprise-cloud" replace />} />
            <Route path="/learning/networks/sdn-vxlan" element={<Navigate to="/learning/networks/enterprise-cloud" replace />} />
            <Route path="/learning/networks/module-16" element={<Navigate to="/learning/networks/enterprise-cloud" replace />} />
            <Route path="/learn/networks/enterprise-cloud" element={<Navigate to="/learning/networks/enterprise-cloud" replace />} />
            <Route path="/learn/networks/datacenter" element={<Navigate to="/learning/networks/enterprise-cloud" replace />} />

            {/* COMPUTER NETWORKS — MODULE 17: NETWORK SECURITY FUNDAMENTALS & THREAT MODELING */}
            <Route path="/learning/networks/threat-modeling" element={<NetworkThreatModeling />} />
            <Route path="/learning/networks/threat-model" element={<Navigate to="/learning/networks/threat-modeling" replace />} />
            <Route path="/learning/networks/cia-triad" element={<Navigate to="/learning/networks/threat-modeling" replace />} />
            <Route path="/learning/networks/stride" element={<Navigate to="/learning/networks/threat-modeling" replace />} />
            <Route path="/learning/networks/module-17" element={<Navigate to="/learning/networks/threat-modeling" replace />} />
            <Route path="/learn/networks/threat-modeling" element={<Navigate to="/learning/networks/threat-modeling" replace />} />

            {/* COMPUTER NETWORKS — MODULE 18: PACKET ANALYSIS & NETWORK RECONNAISSANCE */}
            <Route path="/learning/networks/packet-analysis" element={<NetworkPacketAnalysis />} />
            <Route path="/learning/networks/wireshark" element={<Navigate to="/learning/networks/packet-analysis" replace />} />
            <Route path="/learning/networks/tcpdump" element={<Navigate to="/learning/networks/packet-analysis" replace />} />
            <Route path="/learning/networks/reconnaissance" element={<Navigate to="/learning/networks/packet-analysis" replace />} />
            <Route path="/learning/networks/module-18" element={<Navigate to="/learning/networks/packet-analysis" replace />} />
            <Route path="/learn/networks/packet-analysis" element={<Navigate to="/learning/networks/packet-analysis" replace />} />

            {/* COMPUTER NETWORKS — MODULE 19: COMMON NETWORK ATTACKS & DEFENSIVE COUNTERMEASURES */}
            <Route path="/learning/networks/attacks-defenses" element={<NetworkAttacksDefenses />} />
            <Route path="/learning/networks/attacks" element={<Navigate to="/learning/networks/attacks-defenses" replace />} />
            <Route path="/learning/networks/arp-spoofing" element={<Navigate to="/learning/networks/attacks-defenses" replace />} />
            <Route path="/learning/networks/syn-flood" element={<Navigate to="/learning/networks/attacks-defenses" replace />} />
            <Route path="/learning/networks/module-19" element={<Navigate to="/learning/networks/attacks-defenses" replace />} />
            <Route path="/learn/networks/attacks-defenses" element={<Navigate to="/learning/networks/attacks-defenses" replace />} />

            {/* COMPUTER NETWORKS — MODULE 20: IDS/IPS, SOC MONITORING & INCIDENT RESPONSE */}
            <Route path="/learning/networks/ids-ips-soc" element={<NetworkIdsIpsSoc />} />
            <Route path="/learning/networks/ids-ips" element={<Navigate to="/learning/networks/ids-ips-soc" replace />} />
            <Route path="/learning/networks/suricata-zeek" element={<Navigate to="/learning/networks/ids-ips-soc" replace />} />
            <Route path="/learning/networks/soc-monitoring" element={<Navigate to="/learning/networks/ids-ips-soc" replace />} />
            <Route path="/learning/networks/incident-response" element={<Navigate to="/learning/networks/ids-ips-soc" replace />} />
            <Route path="/learning/networks/module-20" element={<Navigate to="/learning/networks/ids-ips-soc" replace />} />
            <Route path="/learn/networks/ids-ips-soc" element={<Navigate to="/learning/networks/ids-ips-soc" replace />} />

            {/* COMPUTER NETWORKS — MODULE 21: NETWORK PROGRAMMING & AUTOMATION */}
            <Route path="/learning/networks/network-automation" element={<NetworkProgrammingAutomation />} />
            <Route path="/learning/networks/automation" element={<Navigate to="/learning/networks/network-automation" replace />} />
            <Route path="/learning/networks/socket-programming" element={<Navigate to="/learning/networks/network-automation" replace />} />
            <Route path="/learning/networks/python-networking" element={<Navigate to="/learning/networks/network-automation" replace />} />
            <Route path="/learning/networks/netconf-restconf" element={<Navigate to="/learning/networks/network-automation" replace />} />
            <Route path="/learning/networks/module-21" element={<Navigate to="/learning/networks/network-automation" replace />} />
            <Route path="/learn/networks/network-automation" element={<Navigate to="/learning/networks/network-automation" replace />} />

            {/* COMPUTER NETWORKS — MODULE 22: ADVANCED ROUTING, PERFORMANCE & TROUBLESHOOTING */}
            <Route path="/learning/networks/advanced-routing" element={<NetworkAdvancedRouting />} />
            <Route path="/learning/networks/bgp" element={<Navigate to="/learning/networks/advanced-routing" replace />} />
            <Route path="/learning/networks/ospf" element={<Navigate to="/learning/networks/advanced-routing" replace />} />
            <Route path="/learning/networks/troubleshooting" element={<Navigate to="/learning/networks/advanced-routing" replace />} />
            <Route path="/learning/networks/bufferbloat" element={<Navigate to="/learning/networks/advanced-routing" replace />} />
            <Route path="/learning/networks/module-22" element={<Navigate to="/learning/networks/advanced-routing" replace />} />
            <Route path="/learn/networks/advanced-routing" element={<Navigate to="/learning/networks/advanced-routing" replace />} />
            <Route path="/learn/networks/bgp" element={<Navigate to="/learning/networks/advanced-routing" replace />} />
            <Route path="/learn/networks/troubleshooting" element={<Navigate to="/learning/networks/advanced-routing" replace />} />

            {/* COMPUTER NETWORKS — MODULE 23: MODERN NETWORK SECURITY ARCHITECTURE */}
            <Route path="/learning/networks/security-architecture" element={<NetworkSecurityArchitecture />} />
            <Route path="/learning/networks/zero-trust" element={<Navigate to="/learning/networks/security-architecture" replace />} />
            <Route path="/learning/networks/microsegmentation" element={<Navigate to="/learning/networks/security-architecture" replace />} />
            <Route path="/learning/networks/wireguard" element={<Navigate to="/learning/networks/security-architecture" replace />} />
            <Route path="/learning/networks/module-23" element={<Navigate to="/learning/networks/security-architecture" replace />} />
            <Route path="/learn/networks/security-architecture" element={<Navigate to="/learning/networks/security-architecture" replace />} />
            <Route path="/learn/networks/zero-trust" element={<Navigate to="/learning/networks/security-architecture" replace />} />

            {/* COMPUTER NETWORKS — MODULE 24: FINAL CAPSTONE (NETWORK ENGINEERING & SECURITY LAB) */}
            <Route path="/learning/networks/final-capstone" element={<NetworkFinalCapstone />} />
            <Route path="/learning/networks/capstone" element={<Navigate to="/learning/networks/final-capstone" replace />} />
            <Route path="/learning/networks/capstone-project" element={<Navigate to="/learning/networks/final-capstone" replace />} />
            <Route path="/learning/networks/network-lab" element={<Navigate to="/learning/networks/final-capstone" replace />} />
            <Route path="/learning/networks/module-24" element={<Navigate to="/learning/networks/final-capstone" replace />} />
            <Route path="/learn/networks/final-capstone" element={<Navigate to="/learning/networks/final-capstone" replace />} />
            <Route path="/learn/networks/capstone" element={<Navigate to="/learning/networks/final-capstone" replace />} />

            {/* SYSTEM DESIGN COURSE & SEO ALIAS */}
            <Route path="/learn/system-design" element={<Navigate to="/learning/system-design" replace />} />
            <Route path="/learning/system-design" element={<SystemDesignIntro />} />
            <Route path="/learning/system-design/intro" element={<Navigate to="/learning/system-design" replace />} />
            <Route path="/learning/system-design/architectural-thinking" element={<Navigate to="/learning/system-design" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 2: REQUIREMENTS & CAPACITY ESTIMATION */}
            <Route path="/learning/system-design/requirements" element={<SystemDesignRequirements />} />
            <Route path="/learning/system-design/capacity" element={<Navigate to="/learning/system-design/requirements" replace />} />
            <Route path="/learning/system-design/module-2" element={<Navigate to="/learning/system-design/requirements" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 3: APIS, PROTOCOLS & NETWORKING */}
            <Route path="/learning/system-design/networking" element={<SystemDesignNetworking />} />
            <Route path="/learning/system-design/apis" element={<Navigate to="/learning/system-design/networking" replace />} />
            <Route path="/learning/system-design/module-3" element={<Navigate to="/learning/system-design/networking" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 4: MONOLITHS & MICROSERVICES */}
            <Route path="/learning/system-design/architecture" element={<SystemDesignArchitecture />} />
            <Route path="/learning/system-design/microservices" element={<Navigate to="/learning/system-design/architecture" replace />} />
            <Route path="/learning/system-design/modular-monolith" element={<Navigate to="/learning/system-design/architecture" replace />} />
            <Route path="/learning/system-design/module-4" element={<Navigate to="/learning/system-design/architecture" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 5: RELATIONAL DATABASES, NOSQL & INDEXING */}
            <Route path="/learning/system-design/databases" element={<SystemDesignDatabases />} />
            <Route path="/learning/system-design/indexing" element={<Navigate to="/learning/system-design/databases" replace />} />
            <Route path="/learning/system-design/sql" element={<Navigate to="/learning/system-design/databases" replace />} />
            <Route path="/learning/system-design/module-5" element={<Navigate to="/learning/system-design/databases" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 6: CACHING STRATEGIES, EVICTION & CONSISTENCY */}
            <Route path="/learning/system-design/caching" element={<SystemDesignCaching />} />
            <Route path="/learning/system-design/redis" element={<Navigate to="/learning/system-design/caching" replace />} />
            <Route path="/learning/system-design/cdn" element={<Navigate to="/learning/system-design/caching" replace />} />
            <Route path="/learning/system-design/module-6" element={<Navigate to="/learning/system-design/caching" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 7: REPLICATION, PARTITIONING & SHARDING */}
            <Route path="/learning/system-design/replication" element={<SystemDesignReplication />} />
            <Route path="/learning/system-design/sharding" element={<Navigate to="/learning/system-design/replication" replace />} />
            <Route path="/learning/system-design/partitioning" element={<Navigate to="/learning/system-design/replication" replace />} />
            <Route path="/learning/system-design/module-7" element={<Navigate to="/learning/system-design/replication" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 8: OBJECT STORAGE, FILE SYSTEMS, SEARCH ENGINES & DATA PIPELINES */}
            <Route path="/learning/system-design/storage" element={<SystemDesignStorage />} />
            <Route path="/learning/system-design/object-storage" element={<Navigate to="/learning/system-design/storage" replace />} />
            <Route path="/learning/system-design/file-systems" element={<Navigate to="/learning/system-design/storage" replace />} />
            <Route path="/learning/system-design/search-engines" element={<Navigate to="/learning/system-design/storage" replace />} />
            <Route path="/learning/system-design/data-pipelines" element={<Navigate to="/learning/system-design/storage" replace />} />
            <Route path="/learning/system-design/module-8" element={<Navigate to="/learning/system-design/storage" replace />} />
            <Route path="/learn/system-design/storage" element={<Navigate to="/learning/system-design/storage" replace />} />
            <Route path="/learn/system-design/module-8" element={<Navigate to="/learning/system-design/storage" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 9: DISTRIBUTED SYSTEMS, CLOCKS & TIMEOUTS */}
            <Route path="/learning/system-design/distributed-systems" element={<SystemDesignDistributedSystems />} />
            <Route path="/learning/system-design/clocks" element={<Navigate to="/learning/system-design/distributed-systems" replace />} />
            <Route path="/learning/system-design/timeouts" element={<Navigate to="/learning/system-design/distributed-systems" replace />} />
            <Route path="/learning/system-design/module-9" element={<Navigate to="/learning/system-design/distributed-systems" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 10: CONSISTENCY MODELS, REPLICATION & QUORUMS */}
            <Route path="/learning/system-design/consistency" element={<SystemDesignConsistency />} />
            <Route path="/learning/system-design/quorums" element={<Navigate to="/learning/system-design/consistency" replace />} />
            <Route path="/learning/system-design/linearizability" element={<Navigate to="/learning/system-design/consistency" replace />} />
            <Route path="/learning/system-design/module-10" element={<Navigate to="/learning/system-design/consistency" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 11: CONSENSUS, LEADER ELECTION & COORDINATION */}
            <Route path="/learning/system-design/consensus" element={<SystemDesignConsensus />} />
            <Route path="/learning/system-design/leader-election" element={<Navigate to="/learning/system-design/consensus" replace />} />
            <Route path="/learning/system-design/raft" element={<Navigate to="/learning/system-design/consensus" replace />} />
            <Route path="/learning/system-design/module-11" element={<Navigate to="/learning/system-design/consensus" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 12: MESSAGE QUEUES, EDA & STREAMING */}
            <Route path="/learning/system-design/messaging" element={<SystemDesignMessaging />} />
            <Route path="/learning/system-design/event-driven" element={<Navigate to="/learning/system-design/messaging" replace />} />
            <Route path="/learning/system-design/kafka" element={<Navigate to="/learning/system-design/messaging" replace />} />
            <Route path="/learning/system-design/module-12" element={<Navigate to="/learning/system-design/messaging" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 13: TRANSACTIONS, SAGAS & IDEMPOTENCY */}
            <Route path="/learning/system-design/transactions" element={<SystemDesignTransactions />} />
            <Route path="/learning/system-design/sagas" element={<Navigate to="/learning/system-design/transactions" replace />} />
            <Route path="/learning/system-design/idempotency" element={<Navigate to="/learning/system-design/transactions" replace />} />
            <Route path="/learning/system-design/module-13" element={<Navigate to="/learning/system-design/transactions" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 14: LOAD BALANCING, RATE LIMITING & TRAFFIC */}
            <Route path="/learning/system-design/traffic" element={<SystemDesignTraffic />} />
            <Route path="/learning/system-design/load-balancing" element={<Navigate to="/learning/system-design/traffic" replace />} />
            <Route path="/learning/system-design/rate-limiting" element={<Navigate to="/learning/system-design/traffic" replace />} />
            <Route path="/learning/system-design/backpressure" element={<Navigate to="/learning/system-design/traffic" replace />} />
            <Route path="/learning/system-design/module-14" element={<Navigate to="/learning/system-design/traffic" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 15: SCALABILITY & PERFORMANCE MODELING */}
            <Route path="/learning/system-design/scalability" element={<SystemDesignScalability />} />
            <Route path="/learning/system-design/performance" element={<Navigate to="/learning/system-design/scalability" replace />} />
            <Route path="/learning/system-design/bottlenecks" element={<Navigate to="/learning/system-design/scalability" replace />} />
            <Route path="/learning/system-design/capacity-planning" element={<Navigate to="/learning/system-design/scalability" replace />} />
            <Route path="/learning/system-design/module-15" element={<Navigate to="/learning/system-design/scalability" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 16: MULTI-REGION & DISASTER RECOVERY */}
            <Route path="/learning/system-design/multi-region" element={<SystemDesignMultiRegion />} />
            <Route path="/learning/system-design/disaster-recovery" element={<Navigate to="/learning/system-design/multi-region" replace />} />
            <Route path="/learning/system-design/replication-dr" element={<Navigate to="/learning/system-design/multi-region" replace />} />
            <Route path="/learning/system-design/rto-rpo" element={<Navigate to="/learning/system-design/multi-region" replace />} />
            <Route path="/learning/system-design/module-16" element={<Navigate to="/learning/system-design/multi-region" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 17: RELIABILITY, OBSERVABILITY & RESILIENCE */}
            <Route path="/learning/system-design/reliability" element={<SystemDesignReliability />} />
            <Route path="/learning/system-design/observability" element={<Navigate to="/learning/system-design/reliability" replace />} />
            <Route path="/learning/system-design/resilience" element={<Navigate to="/learning/system-design/reliability" replace />} />
            <Route path="/learning/system-design/graceful-degradation" element={<Navigate to="/learning/system-design/reliability" replace />} />
            <Route path="/learning/system-design/module-17" element={<Navigate to="/learning/system-design/reliability" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 18: SECURITY & MULTI-TENANT ARCHITECTURE */}
            <Route path="/learning/system-design/security" element={<SystemDesignSecurity />} />
            <Route path="/learning/system-design/multi-tenancy" element={<Navigate to="/learning/system-design/security" replace />} />
            <Route path="/learning/system-design/authorization" element={<Navigate to="/learning/system-design/security" replace />} />
            <Route path="/learning/system-design/identity" element={<Navigate to="/learning/system-design/security" replace />} />
            <Route path="/learning/system-design/module-18" element={<Navigate to="/learning/system-design/security" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 19: REAL-TIME SYSTEMS, WEBSOCKETS & PRESENCE */}
            <Route path="/learning/system-design/realtime" element={<SystemDesignRealtime />} />
            <Route path="/learning/system-design/websockets" element={<Navigate to="/learning/system-design/realtime" replace />} />
            <Route path="/learning/system-design/presence" element={<Navigate to="/learning/system-design/realtime" replace />} />
            <Route path="/learning/system-design/notifications" element={<Navigate to="/learning/system-design/realtime" replace />} />
            <Route path="/learning/system-design/module-19" element={<Navigate to="/learning/system-design/realtime" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 20: SEARCH, FEEDS & RECOMMENDATIONS */}
            <Route path="/learning/system-design/search" element={<SystemDesignSearch />} />
            <Route path="/learning/system-design/feeds" element={<Navigate to="/learning/system-design/search" replace />} />
            <Route path="/learning/system-design/recommendations" element={<Navigate to="/learning/system-design/search" replace />} />
            <Route path="/learning/system-design/module-20" element={<Navigate to="/learning/system-design/search" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 21: AI SYSTEMS & INFERENCE SERVING */}
            <Route path="/learning/system-design/ai-systems" element={<SystemDesignAIServing />} />
            <Route path="/learning/system-design/inference" element={<Navigate to="/learning/system-design/ai-systems" replace />} />
            <Route path="/learning/system-design/rag" element={<Navigate to="/learning/system-design/ai-systems" replace />} />
            <Route path="/learning/system-design/vector-search" element={<Navigate to="/learning/system-design/ai-systems" replace />} />
            <Route path="/learning/system-design/module-21" element={<Navigate to="/learning/system-design/ai-systems" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 22: CASE STUDIES */}
            <Route path="/learning/system-design/case-studies" element={<SystemDesignCaseStudies />} />
            <Route path="/learning/system-design/url-shortener" element={<Navigate to="/learning/system-design/case-studies" replace />} />
            <Route path="/learning/system-design/chat-service" element={<Navigate to="/learning/system-design/case-studies" replace />} />
            <Route path="/learning/system-design/notification-system" element={<Navigate to="/learning/system-design/case-studies" replace />} />
            <Route path="/learning/system-design/social-feed" element={<Navigate to="/learning/system-design/case-studies" replace />} />
            <Route path="/learning/system-design/module-22" element={<Navigate to="/learning/system-design/case-studies" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 23: ADVANCED CASE STUDIES */}
            <Route path="/learning/system-design/advanced-case-studies" element={<SystemDesignAdvancedCaseStudies />} />
            <Route path="/learning/system-design/video-platform" element={<Navigate to="/learning/system-design/advanced-case-studies" replace />} />
            <Route path="/learning/system-design/ride-hailing" element={<Navigate to="/learning/system-design/advanced-case-studies" replace />} />
            <Route path="/learning/system-design/payment-platform" element={<Navigate to="/learning/system-design/advanced-case-studies" replace />} />
            <Route path="/learning/system-design/ai-service" element={<Navigate to="/learning/system-design/advanced-case-studies" replace />} />
            <Route path="/learning/system-design/module-23" element={<Navigate to="/learning/system-design/advanced-case-studies" replace />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 24: FINAL CAPSTONE */}
            <Route path="/learning/system-design/capstone" element={<SystemDesignCapstone />} />
            <Route path="/learning/system-design/final-capstone" element={<Navigate to="/learning/system-design/capstone" replace />} />
            <Route path="/learning/system-design/module-24" element={<Navigate to="/learning/system-design/capstone" replace />} />

            {/* CLOUD COMPUTING COURSE - MODULE 1: FOUNDATIONS & SEO ALIAS */}
            <Route path="/learn/cloud-computing" element={<Navigate to="/learning/cloud" replace />} />
            <Route path="/learning/cloud" element={<CloudComputing />} />

            {/* CLOUD COMPUTING COURSE - MODULE 2: NETWORKING */}
            <Route path="/learning/cloud/networking" element={<CloudNetworking />} />

            {/* CLOUD COMPUTING COURSE - MODULE 3: COMPUTE */}
            <Route path="/learning/cloud/compute" element={<CloudCompute />} />

            {/* CLOUD COMPUTING COURSE - MODULE 4: STORAGE */}
            <Route path="/learning/cloud/storage" element={<CloudStorage />} />

            {/* CLOUD COMPUTING COURSE - MODULE 5: DATABASES */}
            <Route path="/learning/cloud/databases" element={<CloudDatabases />} />

            {/* CLOUD COMPUTING COURSE - MODULE 6: ARCHITECTURE */}
            <Route path="/learning/cloud/architecture" element={<CloudArchitecture />} />

            {/* CLOUD COMPUTING COURSE - MODULE 7: DEEP AWS ENGINEERING */}
            <Route path="/learning/cloud/aws" element={<CloudAWS />} />

            {/* CLOUD COMPUTING COURSE - MODULE 8: AZURE ARCHITECTURE */}
            <Route path="/learning/cloud/azure" element={<CloudAzure />} />

            {/* CLOUD COMPUTING COURSE - MODULE 9: GOOGLE CLOUD ARCHITECTURE */}
            <Route path="/learning/cloud/gcp" element={<CloudGCP />} />

            {/* CLOUD COMPUTING COURSE - MODULE 10: MULTI-CLOUD ARCHITECTURE */}
            <Route path="/learning/cloud/multicloud" element={<CloudMultiCloud />} />

            {/* CLOUD COMPUTING COURSE - MODULE 11: CLOUD SECURITY ARCHITECTURE */}
            <Route path="/learning/cloud/security" element={<CloudSecurity />} />

            {/* CLOUD COMPUTING COURSE - MODULE 12: CLOUD ECONOMICS & FINOPS */}
            <Route path="/learning/cloud/economics" element={<CloudEconomics />} />

            {/* CLOUD COMPUTING COURSE - MODULE 13: ADVANCED CLOUD SYSTEMS */}
            <Route path="/learning/cloud/advanced" element={<CloudAdvanced />} />

            {/* DEVOPS & SRE TRACK - MODULE 1: LINUX FOR DEVOPS & SEO ALIAS */}
            <Route path="/learn/devops" element={<Navigate to="/learning/devops" replace />} />
            <Route path="/learning/devops/linux" element={<DevOpsLinux />} />
            <Route path="/learning/devops" element={<TrackOverview trackId="devops" />} />

            {/* DEVOPS & SRE TRACK - MODULE 2: GIT & ENGINEERING WORKFLOW */}
            <Route path="/learning/devops/git" element={<DevOpsGit />} />

            {/* DEVOPS & SRE TRACK - MODULE 3: DOCKER & CONTAINER SYSTEMS */}
            <Route path="/learning/devops/docker" element={<DevOpsDocker />} />

            {/* DEVOPS & SRE TRACK - MODULE 4: KUBERNETES & DISTRIBUTED SYSTEMS */}
            <Route path="/learning/devops/k8s" element={<DevOpsK8s />} />
            <Route path="/learning/devops/kubernetes" element={<Navigate to="/learning/devops/k8s" replace />} />

            {/* DEVOPS & SRE TRACK - MODULE 5: INFRASTRUCTURE AS CODE (TERRAFORM) */}
            <Route path="/learning/devops/iac" element={<DevOpsIaC />} />
            <Route path="/learning/devops/terraform" element={<Navigate to="/learning/devops/iac" replace />} />

            {/* DEVOPS & SRE TRACK - MODULE 6: CI/CD & GITOPS */}
            <Route path="/learning/devops/cicd" element={<DevOpsCICD />} />
            <Route path="/learning/devops/gitops" element={<Navigate to="/learning/devops/cicd" replace />} />

            {/* DEVOPS & SRE TRACK - MODULE 7: DEPLOYMENT STRATEGIES */}
            <Route path="/learning/devops/deployment" element={<DevOpsDeployment />} />
            <Route path="/learning/devops/strategies" element={<Navigate to="/learning/devops/deployment" replace />} />

            {/* DEVOPS & SRE TRACK - MODULE 9: SITE RELIABILITY ENGINEERING (SRE) */}
            <Route path="/learning/devops/sre" element={<DevOpsSRE />} />

            {/* DEVOPS & SRE TRACK - MODULE 10: PRODUCTION RELIABILITY */}
            <Route path="/learning/devops/reliability" element={<DevOpsReliability />} />
            <Route path="/learning/devops/resilience" element={<Navigate to="/learning/devops/reliability" replace />} />
            <Route path="/learning/devops/production-reliability" element={<Navigate to="/learning/devops/reliability" replace />} />

            {/* DEVOPS & SRE TRACK - MODULE 11: DEVSECOPS & SUPPLY CHAIN SECURITY */}
            <Route path="/learning/devops/secops" element={<Navigate to="/learning/devops/devsecops" replace />} />
            <Route path="/learn/devops/secops" element={<Navigate to="/learning/devops/devsecops" replace />} />
            <Route path="/learning/devops/devsecops" element={<DevOpsSecOps />} />
            <Route path="/learning/devops/security" element={<Navigate to="/learning/devops/devsecops" replace />} />
            <Route path="/learning/devops/supply-chain" element={<Navigate to="/learning/devops/devsecops" replace />} />

            {/* DEVOPS & SRE TRACK - MODULE 12: PLATFORM ENGINEERING & IDP */}
            <Route path="/learning/devops/platform" element={<DevOpsPlatform />} />
            <Route path="/learning/devops/platform-engineering" element={<Navigate to="/learning/devops/platform" replace />} />
            <Route path="/learning/devops/idp" element={<Navigate to="/learning/devops/platform" replace />} />

            {/* DEVOPS & SRE TRACK - MODULE 13: CAPSTONE SRE / DEVOPS PLATFORM */}
            <Route path="/learning/devops/capstone" element={<DevOpsCapstone />} />
            <Route path="/learning/devops/project" element={<Navigate to="/learning/devops/capstone" replace />} />
            <Route path="/learning/devops/final" element={<Navigate to="/learning/devops/capstone" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 1: INTRODUCTION TO CYBERSECURITY & ETHICAL HACKING */}
            <Route path="/learning/cybersecurity" element={<CybersecurityIntro />} />
            <Route path="/learning/cybersecurity/intro" element={<Navigate to="/learning/cybersecurity" replace />} />
            <Route path="/learning/cybersecurity/module-1" element={<Navigate to="/learning/cybersecurity" replace />} />
            <Route path="/learning/cybersecurity/ethical-hacking" element={<Navigate to="/learning/cybersecurity" replace />} />
            <Route path="/learn/cybersecurity" element={<Navigate to="/learning/cybersecurity" replace />} />
            <Route path="/learn/cybersecurity/intro" element={<Navigate to="/learning/cybersecurity" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 2: NETWORKING FUNDAMENTALS, TCP/IP, DNS, HTTP/HTTPS */}
            <Route path="/learning/cybersecurity/networking" element={<CybersecurityNetworking />} />
            <Route path="/learning/cybersecurity/module-2" element={<Navigate to="/learning/cybersecurity/networking" replace />} />
            <Route path="/learning/cybersecurity/protocols" element={<Navigate to="/learning/cybersecurity/networking" replace />} />
            <Route path="/learning/cybersecurity/tcp-ip" element={<Navigate to="/learning/cybersecurity/networking" replace />} />
            <Route path="/learning/cybersecurity/dns-http" element={<Navigate to="/learning/cybersecurity/networking" replace />} />
            <Route path="/learn/cybersecurity/networking" element={<Navigate to="/learning/cybersecurity/networking" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 3: LINUX FUNDAMENTALS, WINDOWS INTERNALS & CLI */}
            <Route path="/learning/cybersecurity/systems" element={<CybersecuritySystems />} />
            <Route path="/learning/cybersecurity/module-3" element={<Navigate to="/learning/cybersecurity/systems" replace />} />
            <Route path="/learning/cybersecurity/linux-windows" element={<Navigate to="/learning/cybersecurity/systems" replace />} />
            <Route path="/learning/cybersecurity/os-internals" element={<Navigate to="/learning/cybersecurity/systems" replace />} />
            <Route path="/learn/cybersecurity/systems" element={<Navigate to="/learning/cybersecurity/systems" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 4: SECURITY PRINCIPLES, THREAT MODELING, ATTACK SURFACES & RISK MANAGEMENT */}
            <Route path="/learning/cybersecurity/threat-modeling" element={<CybersecurityThreatModeling />} />
            <Route path="/learning/cybersecurity/module-4" element={<Navigate to="/learning/cybersecurity/threat-modeling" replace />} />
            <Route path="/learning/cybersecurity/security-engineering" element={<Navigate to="/learning/cybersecurity/threat-modeling" replace />} />
            <Route path="/learning/cybersecurity/risk-management" element={<Navigate to="/learning/cybersecurity/threat-modeling" replace />} />
            <Route path="/learn/cybersecurity/threat-modeling" element={<Navigate to="/learning/cybersecurity/threat-modeling" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 5: ETHICAL HACKING METHODOLOGY, SCOPE & RULES OF ENGAGEMENT */}
            <Route path="/learning/cybersecurity/methodology" element={<CybersecurityMethodology />} />
            <Route path="/learning/cybersecurity/module-5" element={<Navigate to="/learning/cybersecurity/methodology" replace />} />
            <Route path="/learning/cybersecurity/scope-roe" element={<Navigate to="/learning/cybersecurity/methodology" replace />} />
            <Route path="/learning/cybersecurity/rules-of-engagement" element={<Navigate to="/learning/cybersecurity/methodology" replace />} />
            <Route path="/learning/cybersecurity/ethical-hacking-methodology" element={<Navigate to="/learning/cybersecurity/methodology" replace />} />
            <Route path="/learn/cybersecurity/methodology" element={<Navigate to="/learning/cybersecurity/methodology" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 6: OPEN-SOURCE INTELLIGENCE (OSINT) & PASSIVE RECONNAISSANCE */}
            <Route path="/learning/cybersecurity/osint" element={<CybersecurityOSINT />} />
            <Route path="/learning/cybersecurity/module-6" element={<Navigate to="/learning/cybersecurity/osint" replace />} />
            <Route path="/learning/cybersecurity/passive-reconnaissance" element={<Navigate to="/learning/cybersecurity/osint" replace />} />
            <Route path="/learning/cybersecurity/open-source-intelligence" element={<Navigate to="/learning/cybersecurity/osint" replace />} />
            <Route path="/learn/cybersecurity/osint" element={<Navigate to="/learning/cybersecurity/osint" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 7: NETWORK DISCOVERY, PORT SCANNING & SERVICE ENUMERATION */}
            <Route path="/learning/cybersecurity/recon" element={<CybersecurityRecon />} />
            <Route path="/learning/cybersecurity/module-7" element={<Navigate to="/learning/cybersecurity/recon" replace />} />
            <Route path="/learning/cybersecurity/network-discovery" element={<Navigate to="/learning/cybersecurity/recon" replace />} />
            <Route path="/learning/cybersecurity/port-scanning" element={<Navigate to="/learning/cybersecurity/recon" replace />} />
            <Route path="/learning/cybersecurity/service-enumeration" element={<Navigate to="/learning/cybersecurity/recon" replace />} />
            <Route path="/learn/cybersecurity/recon" element={<Navigate to="/learning/cybersecurity/recon" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 8: VULNERABILITY ASSESSMENT, CVES, CVSS & SECURITY PRIORITIZATION */}
            <Route path="/learning/cybersecurity/vulnerability-assessment" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learning/cybersecurity/module-8" element={<Navigate to="/learning/cybersecurity/vulnerability-assessment" replace />} />
            <Route path="/learning/cybersecurity/cve-cvss" element={<Navigate to="/learning/cybersecurity/vulnerability-assessment" replace />} />
            <Route path="/learning/cybersecurity/cvss" element={<Navigate to="/learning/cybersecurity/vulnerability-assessment" replace />} />
            <Route path="/learning/cybersecurity/security-prioritization" element={<Navigate to="/learning/cybersecurity/vulnerability-assessment" replace />} />
            <Route path="/learning/cybersecurity/scanning" element={<Navigate to="/learning/cybersecurity/vulnerability-assessment" replace />} />
            <Route path="/learn/cybersecurity/vulnerability-assessment" element={<Navigate to="/learning/cybersecurity/vulnerability-assessment" replace />} />
            <Route path="/learn/cybersecurity/module-8" element={<Navigate to="/learning/cybersecurity/vulnerability-assessment" replace />} />
            <Route path="/learn/cybersecurity/cve-cvss" element={<Navigate to="/learning/cybersecurity/vulnerability-assessment" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 9: NETWORK SECURITY, FIREWALLS, IDS/IPS & SEGMENTATION */}
            <Route path="/learning/cybersecurity/network-security" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learning/cybersecurity/module-9" element={<Navigate to="/learning/cybersecurity/network-security" replace />} />
            <Route path="/learning/cybersecurity/firewalls" element={<Navigate to="/learning/cybersecurity/network-security" replace />} />
            <Route path="/learning/cybersecurity/ids-ips" element={<Navigate to="/learning/cybersecurity/network-security" replace />} />
            <Route path="/learning/cybersecurity/segmentation" element={<Navigate to="/learning/cybersecurity/network-security" replace />} />
            <Route path="/learning/cybersecurity/network-defense" element={<Navigate to="/learning/cybersecurity/network-security" replace />} />
            <Route path="/learn/cybersecurity/network-security" element={<Navigate to="/learning/cybersecurity/network-security" replace />} />
            <Route path="/learn/cybersecurity/module-9" element={<Navigate to="/learning/cybersecurity/network-security" replace />} />
            <Route path="/learn/cybersecurity/firewalls" element={<Navigate to="/learning/cybersecurity/network-security" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 10: OPERATING SYSTEM SECURITY, HARDENING & PRIVILEGE MANAGEMENT */}
            <Route path="/learning/cybersecurity/os-security" element={<CybersecurityOSSecurity />} />
            <Route path="/learning/cybersecurity/module-10" element={<Navigate to="/learning/cybersecurity/os-security" replace />} />
            <Route path="/learning/cybersecurity/hardening" element={<Navigate to="/learning/cybersecurity/os-security" replace />} />
            <Route path="/learning/cybersecurity/permissions" element={<Navigate to="/learning/cybersecurity/os-security" replace />} />
            <Route path="/learning/cybersecurity/privilege-management" element={<Navigate to="/learning/cybersecurity/os-security" replace />} />
            <Route path="/learn/cybersecurity/os-security" element={<Navigate to="/learning/cybersecurity/os-security" replace />} />
            <Route path="/learn/cybersecurity/module-10" element={<Navigate to="/learning/cybersecurity/os-security" replace />} />
            <Route path="/learn/cybersecurity/hardening" element={<Navigate to="/learning/cybersecurity/os-security" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 11: IDENTITY & ACCESS MANAGEMENT, AUTHENTICATION, AUTHORIZATION & MFA */}
            <Route path="/learning/cybersecurity/iam" element={<CybersecurityIAM />} />
            <Route path="/learning/cybersecurity/module-11" element={<Navigate to="/learning/cybersecurity/iam" replace />} />
            <Route path="/learning/cybersecurity/identity-access-management" element={<Navigate to="/learning/cybersecurity/iam" replace />} />
            <Route path="/learning/cybersecurity/authentication" element={<Navigate to="/learning/cybersecurity/iam" replace />} />
            <Route path="/learning/cybersecurity/authorization" element={<Navigate to="/learning/cybersecurity/iam" replace />} />
            <Route path="/learning/cybersecurity/mfa" element={<Navigate to="/learning/cybersecurity/iam" replace />} />
            <Route path="/learn/cybersecurity/iam" element={<Navigate to="/learning/cybersecurity/iam" replace />} />
            <Route path="/learn/cybersecurity/module-11" element={<Navigate to="/learning/cybersecurity/iam" replace />} />
            <Route path="/learn/cybersecurity/mfa" element={<Navigate to="/learning/cybersecurity/iam" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 12: CRYPTOGRAPHY, ENCRYPTION, HASHING, PKI, TLS & DIGITAL CERTIFICATES */}
            <Route path="/learning/cybersecurity/cryptography" element={<CybersecurityCryptography />} />
            <Route path="/learning/cybersecurity/module-12" element={<Navigate to="/learning/cybersecurity/cryptography" replace />} />
            <Route path="/learning/cybersecurity/pki" element={<Navigate to="/learning/cybersecurity/cryptography" replace />} />
            <Route path="/learning/cybersecurity/tls" element={<Navigate to="/learning/cybersecurity/cryptography" replace />} />
            <Route path="/learning/cybersecurity/certificates" element={<Navigate to="/learning/cybersecurity/cryptography" replace />} />
            <Route path="/learning/cybersecurity/encryption" element={<Navigate to="/learning/cybersecurity/cryptography" replace />} />
            <Route path="/learn/cybersecurity/cryptography" element={<Navigate to="/learning/cybersecurity/cryptography" replace />} />
            <Route path="/learn/cybersecurity/module-12" element={<Navigate to="/learning/cybersecurity/cryptography" replace />} />
            <Route path="/learn/cybersecurity/pki" element={<Navigate to="/learning/cybersecurity/cryptography" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 13: WEB APPLICATION ARCHITECTURE, HTTP SESSIONS, COOKIES & BROWSER SECURITY */}
            <Route path="/learning/cybersecurity/web-security" element={<CybersecurityWebSecurity />} />
            <Route path="/learning/cybersecurity/module-13" element={<Navigate to="/learning/cybersecurity/web-security" replace />} />
            <Route path="/learning/cybersecurity/http-sessions" element={<Navigate to="/learning/cybersecurity/web-security" replace />} />
            <Route path="/learning/cybersecurity/cookies" element={<Navigate to="/learning/cybersecurity/web-security" replace />} />
            <Route path="/learning/cybersecurity/browser-security" element={<Navigate to="/learning/cybersecurity/web-security" replace />} />
            <Route path="/learning/cybersecurity/sop-cors" element={<Navigate to="/learning/cybersecurity/web-security" replace />} />
            <Route path="/learn/cybersecurity/web-security" element={<Navigate to="/learning/cybersecurity/web-security" replace />} />
            <Route path="/learn/cybersecurity/module-13" element={<Navigate to="/learning/cybersecurity/web-security" replace />} />
            <Route path="/learn/cybersecurity/browser-security" element={<Navigate to="/learning/cybersecurity/web-security" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 14: OWASP TOP 10, INJECTION VULNERABILITIES & SECURE INPUT HANDLING */}
            <Route path="/learning/cybersecurity/owasp-top-10" element={<CybersecurityOWASPTop10 />} />
            <Route path="/learning/cybersecurity/module-14" element={<Navigate to="/learning/cybersecurity/owasp-top-10" replace />} />
            <Route path="/learning/cybersecurity/injection" element={<Navigate to="/learning/cybersecurity/owasp-top-10" replace />} />
            <Route path="/learning/cybersecurity/secure-coding" element={<Navigate to="/learning/cybersecurity/owasp-top-10" replace />} />
            <Route path="/learning/cybersecurity/input-validation" element={<Navigate to="/learning/cybersecurity/owasp-top-10" replace />} />
            <Route path="/learn/cybersecurity/owasp-top-10" element={<Navigate to="/learning/cybersecurity/owasp-top-10" replace />} />
            <Route path="/learn/cybersecurity/module-14" element={<Navigate to="/learning/cybersecurity/owasp-top-10" replace />} />
            <Route path="/learn/cybersecurity/injection" element={<Navigate to="/learning/cybersecurity/owasp-top-10" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 15: AUTHENTICATION FLAWS, ACCESS CONTROL & API SECURITY */}
            <Route path="/learning/cybersecurity/auth-api-security" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learning/cybersecurity/module-15" element={<Navigate to="/learning/cybersecurity/auth-api-security" replace />} />
            <Route path="/learning/cybersecurity/api-security" element={<Navigate to="/learning/cybersecurity/auth-api-security" replace />} />
            <Route path="/learning/cybersecurity/access-control" element={<Navigate to="/learning/cybersecurity/auth-api-security" replace />} />
            <Route path="/learning/cybersecurity/bola-idor" element={<Navigate to="/learning/cybersecurity/auth-api-security" replace />} />
            <Route path="/learning/cybersecurity/jwt-security" element={<Navigate to="/learning/cybersecurity/auth-api-security" replace />} />
            <Route path="/learn/cybersecurity/auth-api-security" element={<Navigate to="/learning/cybersecurity/auth-api-security" replace />} />
            <Route path="/learn/cybersecurity/module-15" element={<Navigate to="/learning/cybersecurity/auth-api-security" replace />} />
            <Route path="/learn/cybersecurity/api-security" element={<Navigate to="/learning/cybersecurity/auth-api-security" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 16: SECURE CODE REVIEW, TESTING & REMEDIATION */}
            <Route path="/learning/cybersecurity/secure-code-review" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learning/cybersecurity/module-16" element={<Navigate to="/learning/cybersecurity/secure-code-review" replace />} />
            <Route path="/learning/cybersecurity/code-review" element={<Navigate to="/learning/cybersecurity/secure-code-review" replace />} />
            <Route path="/learning/cybersecurity/sast-dast" element={<Navigate to="/learning/cybersecurity/secure-code-review" replace />} />
            <Route path="/learning/cybersecurity/remediation-validation" element={<Navigate to="/learning/cybersecurity/secure-code-review" replace />} />
            <Route path="/learning/cybersecurity/devsecops" element={<Navigate to="/learning/cybersecurity/secure-code-review" replace />} />
            <Route path="/learn/cybersecurity/secure-code-review" element={<Navigate to="/learning/cybersecurity/secure-code-review" replace />} />
            <Route path="/learn/cybersecurity/module-16" element={<Navigate to="/learning/cybersecurity/secure-code-review" replace />} />
            <Route path="/learn/cybersecurity/devsecops" element={<Navigate to="/learning/cybersecurity/secure-code-review" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 17: WIRELESS NETWORK SECURITY & WI-FI DEFENSE */}
            <Route path="/learning/cybersecurity/wireless-security" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learning/cybersecurity/module-17" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />
            <Route path="/learning/cybersecurity/wifi" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />
            <Route path="/learning/cybersecurity/wireless" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />
            <Route path="/learning/cybersecurity/wpa3" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />
            <Route path="/learning/cybersecurity/wids-wips" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />
            <Route path="/learn/cybersecurity/wireless-security" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />
            <Route path="/learn/cybersecurity/module-17" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />
            <Route path="/learn/cybersecurity/wifi" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />
            <Route path="/learn/cybersecurity/wireless" element={<Navigate to="/learning/cybersecurity/wireless-security" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 18: CLOUD SECURITY, CONTAINERS, IAM POLICIES & MISCONFIGURATION ASSESSMENT */}
            <Route path="/learning/cybersecurity/cloud-security" element={<CybersecurityCloudSecurity />} />
            <Route path="/learning/cybersecurity/module-18" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />
            <Route path="/learning/cybersecurity/cloud" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />
            <Route path="/learning/cybersecurity/containers" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />
            <Route path="/learning/cybersecurity/kubernetes" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />
            <Route path="/learning/cybersecurity/iam-policies" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />
            <Route path="/learning/cybersecurity/misconfiguration" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />
            <Route path="/learn/cybersecurity/cloud-security" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />
            <Route path="/learn/cybersecurity/module-18" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />
            <Route path="/learn/cybersecurity/containers" element={<Navigate to="/learning/cybersecurity/cloud-security" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 19: MALWARE ANALYSIS, RANSOMWARE DEFENSE & THREAT INTELLIGENCE */}
            <Route path="/learning/cybersecurity/malware-analysis" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learning/cybersecurity/module-19" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learning/cybersecurity/ransomware-defense" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learning/cybersecurity/threat-intelligence" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learning/cybersecurity/malware" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learning/cybersecurity/ransomware" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learning/cybersecurity/threat-intel" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learning/cybersecurity/yara" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learn/cybersecurity/malware-analysis" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learn/cybersecurity/module-19" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />
            <Route path="/learn/cybersecurity/ransomware-defense" element={<Navigate to="/learning/cybersecurity/malware-analysis" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 20: SECURITY MONITORING, SIEM, INCIDENT RESPONSE & FORENSICS */}
            <Route path="/learning/cybersecurity/soc-siem" element={<CybersecuritySOCSIEM />} />
            <Route path="/learning/cybersecurity/module-20" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learning/cybersecurity/security-monitoring" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learning/cybersecurity/siem" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learning/cybersecurity/incident-response" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learning/cybersecurity/forensics" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learning/cybersecurity/digital-forensics" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learning/cybersecurity/soc" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learn/cybersecurity/soc-siem" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learn/cybersecurity/module-20" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />
            <Route path="/learn/cybersecurity/security-monitoring" element={<Navigate to="/learning/cybersecurity/soc-siem" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 21: PENETRATION TESTING PLANNING, EVIDENCE COLLECTION & SAFE EXECUTION */}
            <Route path="/learning/cybersecurity/pentest-planning" element={<CybersecurityPentestPlanning />} />
            <Route path="/learning/cybersecurity/module-21" element={<Navigate to="/learning/cybersecurity/pentest-planning" replace />} />
            <Route path="/learning/cybersecurity/penetration-testing" element={<Navigate to="/learning/cybersecurity/pentest-planning" replace />} />
            <Route path="/learning/cybersecurity/pentest" element={<Navigate to="/learning/cybersecurity/pentest-planning" replace />} />
            <Route path="/learning/cybersecurity/evidence-collection" element={<Navigate to="/learning/cybersecurity/pentest-planning" replace />} />
            <Route path="/learn/cybersecurity/pentest-planning" element={<Navigate to="/learning/cybersecurity/pentest-planning" replace />} />
            <Route path="/learn/cybersecurity/module-21" element={<Navigate to="/learning/cybersecurity/pentest-planning" replace />} />
            <Route path="/learn/cybersecurity/penetration-testing" element={<Navigate to="/learning/cybersecurity/pentest-planning" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 22: RED TEAM, BLUE TEAM, DETECTION ENGINEERING & PURPLE TEAM EXERCISES */}
            <Route path="/learning/cybersecurity/red-blue-purple-teams" element={<CybersecurityRedBluePurple />} />
            <Route path="/learning/cybersecurity/purple-team" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />
            <Route path="/learning/cybersecurity/module-22" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />
            <Route path="/learning/cybersecurity/red-team-blue-team" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />
            <Route path="/learning/cybersecurity/detection-engineering" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />
            <Route path="/learning/cybersecurity/adversary-emulation" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />
            <Route path="/learn/cybersecurity/red-blue-purple-teams" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />
            <Route path="/learn/cybersecurity/purple-team" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />
            <Route path="/learn/cybersecurity/module-22" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />
            <Route path="/learn/cybersecurity/detection-engineering" element={<Navigate to="/learning/cybersecurity/red-blue-purple-teams" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 23: PROFESSIONAL PENETRATION TESTING REPORTS, RISK RATINGS, REMEDIATION & RETESTING */}
            <Route path="/learning/cybersecurity/pentest-reports" element={<CybersecurityPentestReports />} />
            <Route path="/learning/cybersecurity/module-23" element={<Navigate to="/learning/cybersecurity/pentest-reports" replace />} />
            <Route path="/learning/cybersecurity/cvss-v4" element={<Navigate to="/learning/cybersecurity/pentest-reports" replace />} />
            <Route path="/learning/cybersecurity/remediation-retesting" element={<Navigate to="/learning/cybersecurity/pentest-reports" replace />} />
            <Route path="/learning/cybersecurity/penetration-testing-reports" element={<Navigate to="/learning/cybersecurity/pentest-reports" replace />} />
            <Route path="/learn/cybersecurity/pentest-reports" element={<Navigate to="/learning/cybersecurity/pentest-reports" replace />} />
            <Route path="/learn/cybersecurity/module-23" element={<Navigate to="/learning/cybersecurity/pentest-reports" replace />} />
            <Route path="/learn/cybersecurity/remediation-retesting" element={<Navigate to="/learning/cybersecurity/pentest-reports" replace />} />
            <Route path="/learn/cybersecurity/cvss-v4" element={<Navigate to="/learning/cybersecurity/pentest-reports" replace />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 24: FINAL CAPSTONE (ASSESS, DOCUMENT, SECURE, RETEST & DEFEND) */}
            <Route path="/learning/cybersecurity/final-capstone" element={<CybersecurityFinalCapstone />} />
            <Route path="/learning/cybersecurity/module-24" element={<Navigate to="/learning/cybersecurity/final-capstone" replace />} />
            <Route path="/learning/cybersecurity/capstone" element={<Navigate to="/learning/cybersecurity/final-capstone" replace />} />
            <Route path="/learning/cybersecurity/project" element={<Navigate to="/learning/cybersecurity/final-capstone" replace />} />
            <Route path="/learn/cybersecurity/final-capstone" element={<Navigate to="/learning/cybersecurity/final-capstone" replace />} />
            <Route path="/learn/cybersecurity/module-24" element={<Navigate to="/learning/cybersecurity/final-capstone" replace />} />
            <Route path="/learn/cybersecurity/capstone" element={<Navigate to="/learning/cybersecurity/final-capstone" replace />} />

            
                        {/* DIRECT SEO & CURRICULUM COURSE ALIASES */}
            <Route path="/courses/artificial-intelligence" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/courses/generative-ai" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai/generative-ai" element={<Navigate to="/courses/generative-ai" replace />} />

            {/* AI ENGINEERING & GENERATIVE AI TRACK - MODULE 1: FOUNDATIONS & PYTHON FOR AI */}
            <Route path="/learning/ai" element={<AIFoundations />} />
            <Route path="/learning/ai/intro" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learning/ai/foundations" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learning/ai/python" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learning/ai/module-1" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learning/ai-engineering" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learning/ai-engineering/intro" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learning/ai-engineering/foundations" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learning/ai-engineering/python" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learning/ai-engineering/module-1" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learn/ai" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learn/ai/foundations" element={<Navigate to="/learning/ai" replace />} />
            <Route path="/learn/ai-engineering" element={<Navigate to="/learning/ai" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 2: MATHEMATICS FOR AI & MACHINE LEARNING */}
            <Route path="/learning/ai/math" element={<AIMathematics />} />
            <Route path="/learning/ai/math-for-ai" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learning/ai/mathematics" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learning/ai/module-2" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learning/ai/linear-algebra" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learning/ai-engineering/math" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learning/ai-engineering/math-for-ai" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learning/ai-engineering/mathematics" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learning/ai-engineering/module-2" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learn/ai/math" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learn/ai/math-for-ai" element={<Navigate to="/learning/ai/math" replace />} />
            <Route path="/learn/ai/mathematics" element={<Navigate to="/learning/ai/math" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 3: MACHINE LEARNING FUNDAMENTALS */}
            <Route path="/learning/ai/machine-learning" element={<AIMachineLearning />} />
            <Route path="/learning/ai/ml" element={<Navigate to="/learning/ai/machine-learning" replace />} />
            <Route path="/learning/ai/module-3" element={<Navigate to="/learning/ai/machine-learning" replace />} />
            <Route path="/learning/ai/scikit-learn" element={<Navigate to="/learning/ai/machine-learning" replace />} />
            <Route path="/learning/ai-engineering/machine-learning" element={<Navigate to="/learning/ai/machine-learning" replace />} />
            <Route path="/learning/ai-engineering/ml" element={<Navigate to="/learning/ai/machine-learning" replace />} />
            <Route path="/learning/ai-engineering/module-3" element={<Navigate to="/learning/ai/machine-learning" replace />} />
            <Route path="/learn/ai/machine-learning" element={<Navigate to="/learning/ai/machine-learning" replace />} />
            <Route path="/learn/ai/ml" element={<Navigate to="/learning/ai/machine-learning" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 4: DEEP LEARNING & NEURAL NETWORK ENGINEERING */}
            <Route path="/learning/ai/deep-learning" element={<AIDeepLearning />} />
            <Route path="/learning/ai/neural-networks" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learning/ai/pytorch" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learning/ai/module-4" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learning/ai-engineering/deep-learning" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learning/ai-engineering/neural-networks" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learning/ai-engineering/pytorch" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learning/ai-engineering/module-4" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learn/ai/deep-learning" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learn/ai/neural-networks" element={<Navigate to="/learning/ai/deep-learning" replace />} />
            <Route path="/learn/ai/pytorch" element={<Navigate to="/learning/ai/deep-learning" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 5: NATURAL LANGUAGE PROCESSING (NLP) ENGINEERING */}
            <Route path="/learning/ai/nlp" element={<AINaturalLanguageProcessing />} />
            <Route path="/learning/ai/natural-language-processing" element={<Navigate to="/learning/ai/nlp" replace />} />
            <Route path="/learning/ai/text-processing" element={<Navigate to="/learning/ai/nlp" replace />} />
            <Route path="/learning/ai/module-5" element={<Navigate to="/learning/ai/nlp" replace />} />
            <Route path="/learning/ai-engineering/nlp" element={<Navigate to="/learning/ai/nlp" replace />} />
            <Route path="/learning/ai-engineering/natural-language-processing" element={<Navigate to="/learning/ai/nlp" replace />} />
            <Route path="/learning/ai-engineering/module-5" element={<Navigate to="/learning/ai/nlp" replace />} />
            <Route path="/learn/ai/nlp" element={<Navigate to="/learning/ai/nlp" replace />} />
            <Route path="/learn/ai/natural-language-processing" element={<Navigate to="/learning/ai/nlp" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 6: TRANSFORMER ARCHITECTURE FROM SCRATCH */}
            <Route path="/learning/ai/transformers" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai/transformer" element={<Navigate to="/learning/ai/transformers" replace />} />
            <Route path="/learning/ai/attention" element={<Navigate to="/learning/ai/transformers" replace />} />
            <Route path="/learning/ai/module-6" element={<Navigate to="/learning/ai/transformers" replace />} />
            <Route path="/learning/ai-engineering/transformers" element={<Navigate to="/learning/ai/transformers" replace />} />
            <Route path="/learning/ai-engineering/transformer" element={<Navigate to="/learning/ai/transformers" replace />} />
            <Route path="/learning/ai-engineering/attention" element={<Navigate to="/learning/ai/transformers" replace />} />
            <Route path="/learning/ai-engineering/module-6" element={<Navigate to="/learning/ai/transformers" replace />} />
            <Route path="/learn/ai/transformers" element={<Navigate to="/learning/ai/transformers" replace />} />
            <Route path="/learn/ai/transformer" element={<Navigate to="/learning/ai/transformers" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 7: LARGE LANGUAGE MODELS (GPT, LLAMA, QWEN) */}
            <Route path="/learning/ai/llms" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai/llm" element={<Navigate to="/learning/ai/llms" replace />} />
            <Route path="/learning/ai/gpt" element={<Navigate to="/learning/ai/llms" replace />} />
            <Route path="/learning/ai/llama" element={<Navigate to="/learning/ai/llms" replace />} />
            <Route path="/learning/ai/qwen" element={<Navigate to="/learning/ai/llms" replace />} />
            <Route path="/learning/ai/large-language-models" element={<Navigate to="/learning/ai/llms" replace />} />
            <Route path="/learning/ai/module-7" element={<Navigate to="/learning/ai/llms" replace />} />
            <Route path="/learning/ai-engineering/llms" element={<Navigate to="/learning/ai/llms" replace />} />
            <Route path="/learning/ai-engineering/module-7" element={<Navigate to="/learning/ai/llms" replace />} />
            <Route path="/learn/ai/llms" element={<Navigate to="/learning/ai/llms" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 8: LLM TRAINING & FINE-TUNING FOUNDATIONS (LORA & QLORA) */}
            <Route path="/learning/ai/fine-tuning" element={<AILlmFineTuning />} />
            <Route path="/learning/ai/sft" element={<Navigate to="/learning/ai/fine-tuning" replace />} />
            <Route path="/learning/ai/lora" element={<Navigate to="/learning/ai/fine-tuning" replace />} />
            <Route path="/learning/ai/qlora" element={<Navigate to="/learning/ai/fine-tuning" replace />} />
            <Route path="/learning/ai/module-8" element={<Navigate to="/learning/ai/fine-tuning" replace />} />
            <Route path="/learning/ai-engineering/fine-tuning" element={<Navigate to="/learning/ai/fine-tuning" replace />} />
            <Route path="/learning/ai-engineering/module-8" element={<Navigate to="/learning/ai/fine-tuning" replace />} />
            <Route path="/learn/ai/fine-tuning" element={<Navigate to="/learning/ai/fine-tuning" replace />} />
            <Route path="/learn/ai/lora" element={<Navigate to="/learning/ai/fine-tuning" replace />} />
            <Route path="/learn/ai/qlora" element={<Navigate to="/learning/ai/fine-tuning" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 9: PROMPT ENGINEERING & STRUCTURED LLM OUTPUTS */}
            <Route path="/learning/ai/prompt-engineering" element={<AILlmPromptEngineering />} />
            <Route path="/learning/ai/prompts" element={<Navigate to="/learning/ai/prompt-engineering" replace />} />
            <Route path="/learning/ai/prompting" element={<Navigate to="/learning/ai/prompt-engineering" replace />} />
            <Route path="/learning/ai/structured-outputs" element={<Navigate to="/learning/ai/prompt-engineering" replace />} />
            <Route path="/learning/ai/module-9" element={<Navigate to="/learning/ai/prompt-engineering" replace />} />
            <Route path="/learning/ai-engineering/prompt-engineering" element={<Navigate to="/learning/ai/prompt-engineering" replace />} />
            <Route path="/learning/ai-engineering/module-9" element={<Navigate to="/learning/ai/prompt-engineering" replace />} />
            <Route path="/learn/ai/prompt-engineering" element={<Navigate to="/learning/ai/prompt-engineering" replace />} />
            <Route path="/learn/ai/structured-outputs" element={<Navigate to="/learning/ai/prompt-engineering" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 10: EMBEDDINGS, VECTOR DATABASES & SEMANTIC SEARCH */}
            <Route path="/learning/ai/vector-databases" element={<AIVectorDatabases />} />
            <Route path="/learning/ai/embeddings" element={<Navigate to="/learning/ai/vector-databases" replace />} />
            <Route path="/learning/ai/semantic-search" element={<Navigate to="/learning/ai/vector-databases" replace />} />
            <Route path="/learning/ai/faiss" element={<Navigate to="/learning/ai/vector-databases" replace />} />
            <Route path="/learning/ai/chroma" element={<Navigate to="/learning/ai/vector-databases" replace />} />
            <Route path="/learning/ai/module-10" element={<Navigate to="/learning/ai/vector-databases" replace />} />
            <Route path="/learning/ai-engineering/vector-databases" element={<Navigate to="/learning/ai/vector-databases" replace />} />
            <Route path="/learning/ai-engineering/module-10" element={<Navigate to="/learning/ai/vector-databases" replace />} />
            <Route path="/learn/ai/vector-databases" element={<Navigate to="/learning/ai/vector-databases" replace />} />
            <Route path="/learn/ai/embeddings" element={<Navigate to="/learning/ai/vector-databases" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 11: RETRIEVAL-AUGMENTED GENERATION (RAG) ENGINEERING */}
            <Route path="/learning/ai/rag-architecture" element={<AIRagEngineering />} />
            <Route path="/learning/ai/rag" element={<Navigate to="/learning/ai/rag-architecture" replace />} />
            <Route path="/learning/ai/rag-engineering" element={<Navigate to="/learning/ai/rag-architecture" replace />} />
            <Route path="/learning/ai/retrieval-augmented-generation" element={<Navigate to="/learning/ai/rag-architecture" replace />} />
            <Route path="/learning/ai/module-11" element={<Navigate to="/learning/ai/rag-architecture" replace />} />
            <Route path="/learning/ai-engineering/rag-architecture" element={<Navigate to="/learning/ai/rag-architecture" replace />} />
            <Route path="/learning/ai-engineering/module-11" element={<Navigate to="/learning/ai/rag-architecture" replace />} />
            <Route path="/learn/ai/rag-architecture" element={<Navigate to="/learning/ai/rag-architecture" replace />} />
            <Route path="/learn/ai/rag" element={<Navigate to="/learning/ai/rag-architecture" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 12: MULTIMODAL GENERATIVE AI */}
            <Route path="/learning/ai/multimodal-ai" element={<AIMultimodal />} />
            <Route path="/learning/ai/multimodal" element={<Navigate to="/learning/ai/multimodal-ai" replace />} />
            <Route path="/learning/ai/vision-language" element={<Navigate to="/learning/ai/multimodal-ai" replace />} />
            <Route path="/learning/ai/speech-audio" element={<Navigate to="/learning/ai/multimodal-ai" replace />} />
            <Route path="/learning/ai/module-12" element={<Navigate to="/learning/ai/multimodal-ai" replace />} />
            <Route path="/learning/ai-engineering/multimodal-ai" element={<Navigate to="/learning/ai/multimodal-ai" replace />} />
            <Route path="/learning/ai-engineering/module-12" element={<Navigate to="/learning/ai/multimodal-ai" replace />} />
            <Route path="/learn/ai/multimodal-ai" element={<Navigate to="/learning/ai/multimodal-ai" replace />} />
            <Route path="/learn/ai/multimodal" element={<Navigate to="/learning/ai/multimodal-ai" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 13: AI AGENTS & TOOL-CALLING SYSTEMS */}
            <Route path="/learning/ai/ai-agents" element={<AIAgents />} />
            <Route path="/learning/ai/agents" element={<Navigate to="/learning/ai/ai-agents" replace />} />
            <Route path="/learning/ai/tool-calling" element={<Navigate to="/learning/ai/ai-agents" replace />} />
            <Route path="/learning/ai/mcp" element={<Navigate to="/learning/ai/ai-agents" replace />} />
            <Route path="/learning/ai/module-13" element={<Navigate to="/learning/ai/ai-agents" replace />} />
            <Route path="/learning/ai-engineering/ai-agents" element={<Navigate to="/learning/ai/ai-agents" replace />} />
            <Route path="/learning/ai-engineering/module-13" element={<Navigate to="/learning/ai/ai-agents" replace />} />
            <Route path="/learn/ai/ai-agents" element={<Navigate to="/learning/ai/ai-agents" replace />} />
            <Route path="/learn/ai/agents" element={<Navigate to="/learning/ai/ai-agents" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 14: MULTI-AGENT AI SYSTEMS & ORCHESTRATION */}
            <Route path="/learning/ai/multi-agent-systems" element={<AIMultiAgent />} />
            <Route path="/learning/ai/multi-agent" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />
            <Route path="/learning/ai/multiagent" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />
            <Route path="/learning/ai/agent-orchestration" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />
            <Route path="/learning/ai/a2a" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />
            <Route path="/learning/ai/module-14" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />
            <Route path="/learning/ai-engineering/multi-agent-systems" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />
            <Route path="/learning/ai-engineering/module-14" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />
            <Route path="/learn/ai/multi-agent-systems" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />
            <Route path="/learn/ai/multi-agent" element={<Navigate to="/learning/ai/multi-agent-systems" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 15: ADVANCED RAG & KNOWLEDGE ENGINEERING */}
            <Route path="/learning/ai/graph-rag" element={<AIGraphRag />} />
            <Route path="/learning/ai/advanced-rag" element={<Navigate to="/learning/ai/graph-rag" replace />} />
            <Route path="/learning/ai/knowledge-graphs" element={<Navigate to="/learning/ai/graph-rag" replace />} />
            <Route path="/learning/ai/knowledge-engineering" element={<Navigate to="/learning/ai/graph-rag" replace />} />
            <Route path="/learning/ai/graphrag" element={<Navigate to="/learning/ai/graph-rag" replace />} />
            <Route path="/learning/ai/module-15" element={<Navigate to="/learning/ai/graph-rag" replace />} />
            <Route path="/learning/ai-engineering/graph-rag" element={<Navigate to="/learning/ai/graph-rag" replace />} />
            <Route path="/learning/ai-engineering/module-15" element={<Navigate to="/learning/ai/graph-rag" replace />} />
            <Route path="/learn/ai/graph-rag" element={<Navigate to="/learning/ai/graph-rag" replace />} />
            <Route path="/learn/ai/advanced-rag" element={<Navigate to="/learning/ai/graph-rag" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 16: AI EVALUATION, ALIGNMENT & SAFETY ENGINEERING */}
            <Route path="/learning/ai/llm-evaluation" element={<AIEvaluationSafety />} />
            <Route path="/learning/ai/ai-evaluation" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />
            <Route path="/learning/ai/alignment-safety" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />
            <Route path="/learning/ai/evaluation-safety" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />
            <Route path="/learning/ai/safety-engineering" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />
            <Route path="/learning/ai/module-16" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />
            <Route path="/learning/ai-engineering/llm-evaluation" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />
            <Route path="/learning/ai-engineering/module-16" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />
            <Route path="/learn/ai/llm-evaluation" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />
            <Route path="/learn/ai/ai-evaluation" element={<Navigate to="/learning/ai/llm-evaluation" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 17: LLM INFERENCE & MODEL SERVING ENGINEERING */}
            <Route path="/learning/ai/inference-serving" element={<AIInferenceServing />} />
            <Route path="/learning/ai/llm-inference" element={<Navigate to="/learning/ai/inference-serving" replace />} />
            <Route path="/learning/ai/model-serving" element={<Navigate to="/learning/ai/inference-serving" replace />} />
            <Route path="/learning/ai/vllm" element={<Navigate to="/learning/ai/inference-serving" replace />} />
            <Route path="/learning/ai/vllm-optimization" element={<Navigate to="/learning/ai/inference-serving" replace />} />
            <Route path="/learning/ai/module-17" element={<Navigate to="/learning/ai/inference-serving" replace />} />
            <Route path="/learning/ai-engineering/inference-serving" element={<Navigate to="/learning/ai/inference-serving" replace />} />
            <Route path="/learning/ai-engineering/module-17" element={<Navigate to="/learning/ai/inference-serving" replace />} />
            <Route path="/learn/ai/inference-serving" element={<Navigate to="/learning/ai/inference-serving" replace />} />
            <Route path="/learn/ai/llm-inference" element={<Navigate to="/learning/ai/inference-serving" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 18: AI BACKEND ENGINEERING & API DEVELOPMENT */}
            <Route path="/learning/ai/backend-engineering" element={<AIBackendEngineering />} />
            <Route path="/learning/ai/ai-backend" element={<Navigate to="/learning/ai/backend-engineering" replace />} />
            <Route path="/learning/ai/fastapi" element={<Navigate to="/learning/ai/backend-engineering" replace />} />
            <Route path="/learning/ai/api-development" element={<Navigate to="/learning/ai/backend-engineering" replace />} />
            <Route path="/learning/ai/module-18" element={<Navigate to="/learning/ai/backend-engineering" replace />} />
            <Route path="/learning/ai-engineering/backend-engineering" element={<Navigate to="/learning/ai/backend-engineering" replace />} />
            <Route path="/learning/ai-engineering/module-18" element={<Navigate to="/learning/ai/backend-engineering" replace />} />
            <Route path="/learn/ai/backend-engineering" element={<Navigate to="/learning/ai/backend-engineering" replace />} />
            <Route path="/learn/ai/ai-backend" element={<Navigate to="/learning/ai/backend-engineering" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 19: AI MLOPS, DEPLOYMENT & CI/CD */}
            <Route path="/learning/ai/mlops-deployment" element={<AIMlopsDeployment />} />
            <Route path="/learning/ai/mlops" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />
            <Route path="/learning/ai/mlops-llmops" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />
            <Route path="/learning/ai/deployment" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />
            <Route path="/learning/ai/cicd" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />
            <Route path="/learning/ai/module-19" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />
            <Route path="/learning/ai-engineering/mlops-deployment" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />
            <Route path="/learning/ai-engineering/module-19" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />
            <Route path="/learn/ai/mlops-deployment" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />
            <Route path="/learn/ai/mlops" element={<Navigate to="/learning/ai/mlops-deployment" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 20: AI SCALABILITY, OPTIMIZATION & OBSERVABILITY */}
            <Route path="/learning/ai/scalability-optimization" element={<AIScalabilityOptimization />} />
            <Route path="/learning/ai/scalability" element={<Navigate to="/learning/ai/scalability-optimization" replace />} />
            <Route path="/learning/ai/optimization" element={<Navigate to="/learning/ai/scalability-optimization" replace />} />
            <Route path="/learning/ai/observability" element={<Navigate to="/learning/ai/scalability-optimization" replace />} />
            <Route path="/learning/ai/module-20" element={<Navigate to="/learning/ai/scalability-optimization" replace />} />
            <Route path="/learning/ai-engineering/scalability-optimization" element={<Navigate to="/learning/ai/scalability-optimization" replace />} />
            <Route path="/learning/ai-engineering/module-20" element={<Navigate to="/learning/ai/scalability-optimization" replace />} />
            <Route path="/learn/ai/scalability-optimization" element={<Navigate to="/learning/ai/scalability-optimization" replace />} />
            <Route path="/learn/ai/scalability" element={<Navigate to="/learning/ai/scalability-optimization" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 21: FINE-TUNING LLMS FOR DOMAIN-SPECIFIC APPLICATIONS */}
            <Route path="/learning/ai/fine-tuning-domain" element={<AIFineTuningDomain />} />
            <Route path="/learning/ai/domain-fine-tuning" element={<Navigate to="/learning/ai/fine-tuning-domain" replace />} />
            <Route path="/learning/ai/lora-qlora" element={<Navigate to="/learning/ai/fine-tuning-domain" replace />} />
            <Route path="/learning/ai/fine-tuning-llms" element={<Navigate to="/learning/ai/fine-tuning-domain" replace />} />
            <Route path="/learning/ai/module-21" element={<Navigate to="/learning/ai/fine-tuning-domain" replace />} />
            <Route path="/learning/ai-engineering/fine-tuning-domain" element={<Navigate to="/learning/ai/fine-tuning-domain" replace />} />
            <Route path="/learning/ai-engineering/module-21" element={<Navigate to="/learning/ai/fine-tuning-domain" replace />} />
            <Route path="/learn/ai/fine-tuning-domain" element={<Navigate to="/learning/ai/fine-tuning-domain" replace />} />
            <Route path="/learn/ai/domain-fine-tuning" element={<Navigate to="/learning/ai/fine-tuning-domain" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 22: BUILDING SMALL LANGUAGE MODELS FROM SCRATCH */}
            <Route path="/learning/ai/scratch-slm" element={<AIScratchLlm />} />
            <Route path="/learning/ai/small-language-models" element={<Navigate to="/learning/ai/scratch-slm" replace />} />
            <Route path="/learning/ai/tiny-gpt" element={<Navigate to="/learning/ai/scratch-slm" replace />} />
            <Route path="/learning/ai/building-slm" element={<Navigate to="/learning/ai/scratch-slm" replace />} />
            <Route path="/learning/ai/slm-from-scratch" element={<Navigate to="/learning/ai/scratch-slm" replace />} />
            <Route path="/learning/ai/module-22" element={<Navigate to="/learning/ai/scratch-slm" replace />} />
            <Route path="/learning/ai-engineering/scratch-slm" element={<Navigate to="/learning/ai/scratch-slm" replace />} />
            <Route path="/learning/ai-engineering/module-22" element={<Navigate to="/learning/ai/scratch-slm" replace />} />
            <Route path="/learn/ai/scratch-slm" element={<Navigate to="/learning/ai/scratch-slm" replace />} />
            <Route path="/learn/ai/tiny-gpt" element={<Navigate to="/learning/ai/scratch-slm" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 23: AI SYSTEM DESIGN & REAL-WORLD ARCHITECTURE */}
            <Route path="/learning/ai/system-design" element={<AISystemDesign />} />
            <Route path="/learning/ai/ai-system-design" element={<Navigate to="/learning/ai/system-design" replace />} />
            <Route path="/learning/ai/architecture" element={<Navigate to="/learning/ai/system-design" replace />} />
            <Route path="/learning/ai/module-23" element={<Navigate to="/learning/ai/system-design" replace />} />
            <Route path="/learning/ai-engineering/system-design" element={<Navigate to="/learning/ai/system-design" replace />} />
            <Route path="/learning/ai-engineering/ai-system-design" element={<Navigate to="/learning/ai/system-design" replace />} />
            <Route path="/learning/ai-engineering/module-23" element={<Navigate to="/learning/ai/system-design" replace />} />
            <Route path="/learn/ai/system-design" element={<Navigate to="/learning/ai/system-design" replace />} />
            <Route path="/learn/ai/ai-system-design" element={<Navigate to="/learning/ai/system-design" replace />} />

            {/* AI ENGINEERING TRACK - MODULE 24: FINAL AI ENGINEERING CAPSTONE */}
            <Route path="/learning/ai/final-capstone" element={<AIFinalCapstone />} />
            <Route path="/learning/ai/capstone" element={<Navigate to="/learning/ai/final-capstone" replace />} />
            <Route path="/learning/ai/ai-capstone" element={<Navigate to="/learning/ai/final-capstone" replace />} />
            <Route path="/learning/ai/module-24" element={<Navigate to="/learning/ai/final-capstone" replace />} />
            <Route path="/learning/ai-engineering/final-capstone" element={<Navigate to="/learning/ai/final-capstone" replace />} />
            <Route path="/learning/ai-engineering/capstone" element={<Navigate to="/learning/ai/final-capstone" replace />} />
            <Route path="/learning/ai-engineering/module-24" element={<Navigate to="/learning/ai/final-capstone" replace />} />
            <Route path="/learn/ai/final-capstone" element={<Navigate to="/learning/ai/final-capstone" replace />} />
            <Route path="/learn/ai/capstone" element={<Navigate to="/learning/ai/final-capstone" replace />} />

            {/* BLOCKCHAIN TECHNOLOGY & DECENTRALIZED SYSTEMS */}
            <Route path="/learning/blockchain" element={<Navigate to="/courses/blockchain" replace />} />
            <Route path="/learning/blockchain/intro" element={<BlockchainIntro />} />
            <Route path="/learning/blockchain/module-1" element={<Navigate to="/learning/blockchain/intro" replace />} />
            <Route path="/learning/blockchain-technology" element={<Navigate to="/courses/blockchain" replace />} />
            <Route path="/courses/blockchain" element={<BlockchainIntro />} />
            <Route path="/courses/blockchain-technology" element={<Navigate to="/courses/blockchain" replace />} />
            <Route path="/learn/blockchain" element={<Navigate to="/courses/blockchain" replace />} />
            <Route path="/learn/blockchain/intro" element={<Navigate to="/learning/blockchain/intro" replace />} />
            <Route path="/learning/blockchain/cryptography" element={<BlockchainCryptography />} />
            <Route path="/learning/blockchain/crypto" element={<Navigate to="/learning/blockchain/cryptography" replace />} />
            <Route path="/learning/blockchain/module-2" element={<Navigate to="/learning/blockchain/cryptography" replace />} />
            <Route path="/learn/blockchain/cryptography" element={<Navigate to="/learning/blockchain/cryptography" replace />} />
            <Route path="/learn/blockchain/crypto" element={<Navigate to="/learning/blockchain/cryptography" replace />} />
            <Route path="/learning/blockchain/consensus" element={<BlockchainConsensus />} />
            <Route path="/learning/blockchain/distributed-systems" element={<Navigate to="/learning/blockchain/consensus" replace />} />
            <Route path="/learning/blockchain/module-3" element={<Navigate to="/learning/blockchain/consensus" replace />} />
            <Route path="/learn/blockchain/consensus" element={<Navigate to="/learning/blockchain/consensus" replace />} />
            <Route path="/learn/blockchain/distributed-systems" element={<Navigate to="/learning/blockchain/consensus" replace />} />
            <Route path="/learning/blockchain/bitcoin-utxo" element={<BlockchainBitcoin />} />
            <Route path="/learning/blockchain/bitcoin" element={<Navigate to="/learning/blockchain/bitcoin-utxo" replace />} />
            <Route path="/learning/blockchain/transactions" element={<Navigate to="/learning/blockchain/bitcoin-utxo" replace />} />
            <Route path="/learning/blockchain/module-4" element={<Navigate to="/learning/blockchain/bitcoin-utxo" replace />} />
            <Route path="/learn/blockchain/bitcoin-utxo" element={<Navigate to="/learning/blockchain/bitcoin-utxo" replace />} />
            <Route path="/learn/blockchain/bitcoin" element={<Navigate to="/learning/blockchain/bitcoin-utxo" replace />} />
            <Route path="/learning/blockchain/ethereum-evm" element={<BlockchainEthereum />} />
            <Route path="/learning/blockchain/ethereum" element={<Navigate to="/learning/blockchain/ethereum-evm" replace />} />
            <Route path="/learning/blockchain/module-5" element={<Navigate to="/learning/blockchain/ethereum-evm" replace />} />
            <Route path="/learn/blockchain/ethereum-evm" element={<Navigate to="/learning/blockchain/ethereum-evm" replace />} />
            <Route path="/learn/blockchain/ethereum" element={<Navigate to="/learning/blockchain/ethereum-evm" replace />} />

            {/* BLOCKCHAIN TECHNOLOGY - MODULE 6: ETHEREUM VIRTUAL MACHINE (EVM) */}
            <Route path="/learning/blockchain/evm-internals" element={<BlockchainEVM />} />
            <Route path="/learning/blockchain/evm" element={<Navigate to="/learning/blockchain/evm-internals" replace />} />
            <Route path="/learning/blockchain/module-6" element={<Navigate to="/learning/blockchain/evm-internals" replace />} />
            <Route path="/learn/blockchain/evm-internals" element={<Navigate to="/learning/blockchain/evm-internals" replace />} />
            <Route path="/learn/blockchain/evm" element={<Navigate to="/learning/blockchain/evm-internals" replace />} />

            {/* BLOCKCHAIN TECHNOLOGY - MODULE 7: SOLIDITY PROGRAMMING FUNDAMENTALS */}
            <Route path="/learning/blockchain/solidity" element={<BlockchainSolidity />} />
            <Route path="/learning/blockchain/solidity-fundamentals" element={<Navigate to="/learning/blockchain/solidity" replace />} />
            <Route path="/learning/blockchain/module-7" element={<Navigate to="/learning/blockchain/solidity" replace />} />
            <Route path="/learn/blockchain/solidity" element={<Navigate to="/learning/blockchain/solidity" replace />} />
            <Route path="/learn/blockchain/solidity-fundamentals" element={<Navigate to="/learning/blockchain/solidity" replace />} />

            {/* BLOCKCHAIN TECHNOLOGY - MODULE 8: ADVANCED SOLIDITY & SMART CONTRACT DESIGN */}
            <Route path="/learning/blockchain/advanced-solidity" element={<BlockchainAdvancedSolidity />} />
            <Route path="/learning/blockchain/smart-contract-design" element={<Navigate to="/learning/blockchain/advanced-solidity" replace />} />
            <Route path="/learning/blockchain/module-8" element={<Navigate to="/learning/blockchain/advanced-solidity" replace />} />
            <Route path="/learning/blockchain/dapps-web3" element={<Navigate to="/learning/blockchain/advanced-solidity" replace />} />
            <Route path="/learn/blockchain/advanced-solidity" element={<Navigate to="/learning/blockchain/advanced-solidity" replace />} />
            <Route path="/learn/blockchain/smart-contract-design" element={<Navigate to="/learning/blockchain/advanced-solidity" replace />} />
            <Route path="/learn/blockchain/dapps-web3" element={<Navigate to="/learning/blockchain/advanced-solidity" replace />} />
            {/* BLOCKCHAIN TECHNOLOGY - MODULE 9: SMART CONTRACT DEVELOPMENT & ARCHITECTURE */}
            <Route path="/learning/blockchain/architecture" element={<BlockchainArchitecture />} />
            <Route path="/learning/blockchain/contract-architecture" element={<Navigate to="/learning/blockchain/architecture" replace />} />
            <Route path="/learning/blockchain/module-9" element={<Navigate to="/learning/blockchain/architecture" replace />} />
            <Route path="/learning/blockchain/enterprise-hyperledger" element={<Navigate to="/learning/blockchain/architecture" replace />} />
            <Route path="/learn/blockchain/architecture" element={<Navigate to="/learning/blockchain/architecture" replace />} />
            <Route path="/learn/blockchain/contract-architecture" element={<Navigate to="/learning/blockchain/architecture" replace />} />

            {/* Blockchain Module 10: Smart Contract Testing with Foundry & Hardhat */}
            <Route path="/learning/blockchain/testing" element={<BlockchainTesting />} />
            <Route path="/learning/blockchain/smart-contract-testing" element={<Navigate to="/learning/blockchain/testing" replace />} />
            <Route path="/learning/blockchain/foundry-hardhat" element={<Navigate to="/learning/blockchain/testing" replace />} />
            <Route path="/learning/blockchain/module-10" element={<Navigate to="/learning/blockchain/testing" replace />} />
            <Route path="/learning/blockchain/scalability-l2" element={<Navigate to="/learning/blockchain/testing" replace />} />
            <Route path="/learn/blockchain/testing" element={<Navigate to="/learning/blockchain/testing" replace />} />
            <Route path="/learn/blockchain/smart-contract-testing" element={<Navigate to="/learning/blockchain/testing" replace />} />
            <Route path="/learn/blockchain/foundry-hardhat" element={<Navigate to="/learning/blockchain/testing" replace />} />

            {/* Blockchain Module 11: Wallets, Keys & Transaction Signing */}
            <Route path="/learning/blockchain/wallets-keys" element={<BlockchainWallets />} />
            <Route path="/learning/blockchain/wallets" element={<Navigate to="/learning/blockchain/wallets-keys" replace />} />
            <Route path="/learning/blockchain/transaction-signing" element={<Navigate to="/learning/blockchain/wallets-keys" replace />} />
            <Route path="/learning/blockchain/module-11" element={<Navigate to="/learning/blockchain/wallets-keys" replace />} />
            <Route path="/learn/blockchain/wallets-keys" element={<Navigate to="/learning/blockchain/wallets-keys" replace />} />
            <Route path="/learn/blockchain/wallets" element={<Navigate to="/learning/blockchain/wallets-keys" replace />} />
            <Route path="/learn/blockchain/transaction-signing" element={<Navigate to="/learning/blockchain/wallets-keys" replace />} />

            {/* Blockchain Module 12: ERC Token Standards */}
            <Route path="/learning/blockchain/tokens" element={<BlockchainTokens />} />
            <Route path="/learning/blockchain/erc-token-standards" element={<Navigate to="/learning/blockchain/tokens" replace />} />
            <Route path="/learning/blockchain/token-standards" element={<Navigate to="/learning/blockchain/tokens" replace />} />
            <Route path="/learning/blockchain/erc20-erc721" element={<Navigate to="/learning/blockchain/tokens" replace />} />
            <Route path="/learning/blockchain/module-12" element={<Navigate to="/learning/blockchain/tokens" replace />} />
            <Route path="/learn/blockchain/tokens" element={<Navigate to="/learning/blockchain/tokens" replace />} />
            <Route path="/learn/blockchain/erc-token-standards" element={<Navigate to="/learning/blockchain/tokens" replace />} />
            <Route path="/learn/blockchain/token-standards" element={<Navigate to="/learning/blockchain/tokens" replace />} />
            <Route path="/learn/blockchain/module-12" element={<Navigate to="/learning/blockchain/tokens" replace />} />

            {/* Blockchain Module 13: Web3.js, Ethers.js & Viem */}
            <Route path="/learning/blockchain/web3-libraries" element={<BlockchainWeb3Libraries />} />
            <Route path="/learning/blockchain/ethers-viem" element={<Navigate to="/learning/blockchain/web3-libraries" replace />} />
            <Route path="/learning/blockchain/web3js-ethers-viem" element={<Navigate to="/learning/blockchain/web3-libraries" replace />} />
            <Route path="/learning/blockchain/module-13" element={<Navigate to="/learning/blockchain/web3-libraries" replace />} />
            <Route path="/learn/blockchain/web3-libraries" element={<Navigate to="/learning/blockchain/web3-libraries" replace />} />
            <Route path="/learn/blockchain/ethers-viem" element={<Navigate to="/learning/blockchain/web3-libraries" replace />} />
            <Route path="/learn/blockchain/module-13" element={<Navigate to="/learning/blockchain/web3-libraries" replace />} />

            {/* Blockchain Module 14: Full-Stack DApp Development */}
            <Route path="/learning/blockchain/dapp-development" element={<BlockchainDAppDevelopment />} />
            <Route path="/learning/blockchain/fullstack-dapp" element={<Navigate to="/learning/blockchain/dapp-development" replace />} />
            <Route path="/learning/blockchain/full-stack-dapp" element={<Navigate to="/learning/blockchain/dapp-development" replace />} />
            <Route path="/learning/blockchain/module-14" element={<Navigate to="/learning/blockchain/dapp-development" replace />} />
            <Route path="/learn/blockchain/dapp-development" element={<Navigate to="/learning/blockchain/dapp-development" replace />} />
            <Route path="/learn/blockchain/fullstack-dapp" element={<Navigate to="/learning/blockchain/dapp-development" replace />} />
            <Route path="/learn/blockchain/module-14" element={<Navigate to="/learning/blockchain/dapp-development" replace />} />

            {/* Blockchain Module 15: IPFS & Decentralized Storage */}
            <Route path="/learning/blockchain/ipfs-storage" element={<BlockchainStorageIPFS />} />
            <Route path="/learning/blockchain/decentralized-storage" element={<Navigate to="/learning/blockchain/ipfs-storage" replace />} />
            <Route path="/learning/blockchain/ipfs" element={<Navigate to="/learning/blockchain/ipfs-storage" replace />} />
            <Route path="/learning/blockchain/module-15" element={<Navigate to="/learning/blockchain/ipfs-storage" replace />} />
            <Route path="/learn/blockchain/ipfs-storage" element={<Navigate to="/learning/blockchain/ipfs-storage" replace />} />
            <Route path="/learn/blockchain/decentralized-storage" element={<Navigate to="/learning/blockchain/ipfs-storage" replace />} />
            <Route path="/learn/blockchain/module-15" element={<Navigate to="/learning/blockchain/ipfs-storage" replace />} />

            {/* Blockchain Module 16: Decentralized Finance (DeFi) Architecture */}
            <Route path="/learning/blockchain/defi-protocols" element={<BlockchainDeFiProtocols />} />
            <Route path="/learning/blockchain/defi" element={<Navigate to="/learning/blockchain/defi-protocols" replace />} />
            <Route path="/learning/blockchain/decentralized-finance" element={<Navigate to="/learning/blockchain/defi-protocols" replace />} />
            <Route path="/learning/blockchain/module-16" element={<Navigate to="/learning/blockchain/defi-protocols" replace />} />
            <Route path="/learn/blockchain/defi-protocols" element={<Navigate to="/learning/blockchain/defi-protocols" replace />} />
            <Route path="/learn/blockchain/defi" element={<Navigate to="/learning/blockchain/defi-protocols" replace />} />
            <Route path="/learn/blockchain/module-16" element={<Navigate to="/learning/blockchain/defi-protocols" replace />} />

            {/* Blockchain Module 17: Decentralized Exchanges & Lending Protocols */}
            <Route path="/learning/blockchain/dex-lending" element={<BlockchainDEXLending />} />
            <Route path="/learning/blockchain/dexes-and-lending" element={<Navigate to="/learning/blockchain/dex-lending" replace />} />
            <Route path="/learning/blockchain/dex-protocols" element={<Navigate to="/learning/blockchain/dex-lending" replace />} />
            <Route path="/learning/blockchain/module-17" element={<Navigate to="/learning/blockchain/dex-lending" replace />} />
            <Route path="/learn/blockchain/dex-lending" element={<Navigate to="/learning/blockchain/dex-lending" replace />} />
            <Route path="/learn/blockchain/dexes-and-lending" element={<Navigate to="/learning/blockchain/dex-lending" replace />} />
            <Route path="/learn/blockchain/module-17" element={<Navigate to="/learning/blockchain/dex-lending" replace />} />

            {/* Blockchain Module 18: Blockchain Security & Smart Contract Auditing */}
            <Route path="/learning/blockchain/security-vulnerabilities" element={<BlockchainSecurityAuditing />} />
            <Route path="/learning/blockchain/security-auditing" element={<Navigate to="/learning/blockchain/security-vulnerabilities" replace />} />
            <Route path="/learning/blockchain/smart-contract-security" element={<Navigate to="/learning/blockchain/security-vulnerabilities" replace />} />
            <Route path="/learning/blockchain/module-18" element={<Navigate to="/learning/blockchain/security-vulnerabilities" replace />} />
            <Route path="/learn/blockchain/security-vulnerabilities" element={<Navigate to="/learning/blockchain/security-vulnerabilities" replace />} />
            <Route path="/learn/blockchain/security-auditing" element={<Navigate to="/learning/blockchain/security-vulnerabilities" replace />} />
            <Route path="/learn/blockchain/module-18" element={<Navigate to="/learning/blockchain/security-vulnerabilities" replace />} />

            {/* Blockchain Module 19: Layer 2 & Blockchain Scaling */}
            <Route path="/learning/blockchain/layer-2-scaling" element={<BlockchainLayer2Scaling />} />
            <Route path="/learning/blockchain/layer2-scaling" element={<Navigate to="/learning/blockchain/layer-2-scaling" replace />} />
            <Route path="/learning/blockchain/layer-2" element={<Navigate to="/learning/blockchain/layer-2-scaling" replace />} />
            <Route path="/learning/blockchain/rollups" element={<Navigate to="/learning/blockchain/layer-2-scaling" replace />} />
            <Route path="/learning/blockchain/module-19" element={<Navigate to="/learning/blockchain/layer-2-scaling" replace />} />
            <Route path="/learn/blockchain/layer-2-scaling" element={<Navigate to="/learning/blockchain/layer-2-scaling" replace />} />
            <Route path="/learn/blockchain/layer2-scaling" element={<Navigate to="/learning/blockchain/layer-2-scaling" replace />} />
            <Route path="/learn/blockchain/layer-2" element={<Navigate to="/learning/blockchain/layer-2-scaling" replace />} />
            <Route path="/learn/blockchain/module-19" element={<Navigate to="/learning/blockchain/layer-2-scaling" replace />} />

            {/* Blockchain Module 20: Oracles & Chainlink */}
            <Route path="/learning/blockchain/oracles-chainlink" element={<BlockchainOraclesChainlink />} />
            <Route path="/learning/blockchain/oracles" element={<Navigate to="/learning/blockchain/oracles-chainlink" replace />} />
            <Route path="/learning/blockchain/chainlink" element={<Navigate to="/learning/blockchain/oracles-chainlink" replace />} />
            <Route path="/learning/blockchain/module-20" element={<Navigate to="/learning/blockchain/oracles-chainlink" replace />} />
            <Route path="/learn/blockchain/oracles-chainlink" element={<Navigate to="/learning/blockchain/oracles-chainlink" replace />} />
            <Route path="/learn/blockchain/oracles" element={<Navigate to="/learning/blockchain/oracles-chainlink" replace />} />
            <Route path="/learn/blockchain/chainlink" element={<Navigate to="/learning/blockchain/oracles-chainlink" replace />} />
            <Route path="/learn/blockchain/module-20" element={<Navigate to="/learning/blockchain/oracles-chainlink" replace />} />

            {/* Blockchain Module 21: DAOs & Blockchain Governance */}
            <Route path="/learning/blockchain/daos-governance" element={<BlockchainDAOsGovernance />} />
            <Route path="/learning/blockchain/daos" element={<Navigate to="/learning/blockchain/daos-governance" replace />} />
            <Route path="/learning/blockchain/dao" element={<Navigate to="/learning/blockchain/daos-governance" replace />} />
            <Route path="/learning/blockchain/governance" element={<Navigate to="/learning/blockchain/daos-governance" replace />} />
            <Route path="/learning/blockchain/module-21" element={<Navigate to="/learning/blockchain/daos-governance" replace />} />
            <Route path="/learn/blockchain/daos-governance" element={<Navigate to="/learning/blockchain/daos-governance" replace />} />
            <Route path="/learn/blockchain/daos" element={<Navigate to="/learning/blockchain/daos-governance" replace />} />
            <Route path="/learn/blockchain/governance" element={<Navigate to="/learning/blockchain/daos-governance" replace />} />
            <Route path="/learn/blockchain/module-21" element={<Navigate to="/learning/blockchain/daos-governance" replace />} />

            {/* Blockchain Module 22: Hyperledger Fabric & Enterprise Blockchain */}
            <Route path="/learning/blockchain/hyperledger-fabric" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learning/blockchain/fabric" element={<Navigate to="/learning/blockchain/hyperledger-fabric" replace />} />
            <Route path="/learning/blockchain/hyperledger" element={<Navigate to="/learning/blockchain/hyperledger-fabric" replace />} />
            <Route path="/learning/blockchain/enterprise-blockchain" element={<Navigate to="/learning/blockchain/hyperledger-fabric" replace />} />
            <Route path="/learning/blockchain/module-22" element={<Navigate to="/learning/blockchain/hyperledger-fabric" replace />} />
            <Route path="/learn/blockchain/hyperledger-fabric" element={<Navigate to="/learning/blockchain/hyperledger-fabric" replace />} />
            <Route path="/learn/blockchain/fabric" element={<Navigate to="/learning/blockchain/hyperledger-fabric" replace />} />
            <Route path="/learn/blockchain/hyperledger" element={<Navigate to="/learning/blockchain/hyperledger-fabric" replace />} />
            <Route path="/learn/blockchain/module-22" element={<Navigate to="/learning/blockchain/hyperledger-fabric" replace />} />

            {/* Blockchain Module 23: Solana Development with Rust */}
            <Route path="/learning/blockchain/solana-rust" element={<BlockchainSolanaRust />} />
            <Route path="/learning/blockchain/solana" element={<Navigate to="/learning/blockchain/solana-rust" replace />} />
            <Route path="/learning/blockchain/solana-development" element={<Navigate to="/learning/blockchain/solana-rust" replace />} />
            <Route path="/learning/blockchain/anchor" element={<Navigate to="/learning/blockchain/solana-rust" replace />} />
            <Route path="/learning/blockchain/module-23" element={<Navigate to="/learning/blockchain/solana-rust" replace />} />
            <Route path="/learn/blockchain/solana-rust" element={<Navigate to="/learning/blockchain/solana-rust" replace />} />
            <Route path="/learn/blockchain/solana" element={<Navigate to="/learning/blockchain/solana-rust" replace />} />
            <Route path="/learn/blockchain/anchor" element={<Navigate to="/learning/blockchain/solana-rust" replace />} />
            <Route path="/learn/blockchain/module-23" element={<Navigate to="/learning/blockchain/solana-rust" replace />} />

            {/* Blockchain Module 24: Final Blockchain Capstone Project */}
            <Route path="/learning/blockchain/final-capstone" element={<BlockchainFinalCapstone />} />
            <Route path="/learning/blockchain/capstone" element={<Navigate to="/learning/blockchain/final-capstone" replace />} />
            <Route path="/learning/blockchain/capstone-project" element={<Navigate to="/learning/blockchain/final-capstone" replace />} />
            <Route path="/learning/blockchain/module-24" element={<Navigate to="/learning/blockchain/final-capstone" replace />} />
            <Route path="/learn/blockchain/final-capstone" element={<Navigate to="/learning/blockchain/final-capstone" replace />} />
            <Route path="/learn/blockchain/capstone" element={<Navigate to="/learning/blockchain/final-capstone" replace />} />
            <Route path="/learn/blockchain/capstone-project" element={<Navigate to="/learning/blockchain/final-capstone" replace />} />
            <Route path="/learn/blockchain/module-24" element={<Navigate to="/learning/blockchain/final-capstone" replace />} />










                        {/* DATA ENGINEERING MASTER COURSE */}
            <Route path="/learning/data-engineering" element={<Navigate to="/courses/data-engineering" replace />} />
            <Route path="/learning/data-engineering/intro" element={<DataEngineeringIntro />} />
            <Route path="/learning/data-engineering/module-1" element={<Navigate to="/learning/data-engineering/intro" replace />} />
            <Route path="/courses/data-engineering" element={<DataEngineeringIntro />} />
            <Route path="/learn/data-engineering" element={<Navigate to="/learning/data-engineering/intro" replace />} />
            <Route path="/learn/data-engineering/intro" element={<Navigate to="/learning/data-engineering/intro" replace />} />
            <Route path="/learning/data-engineering/python" element={<DataEngineeringPython />} />
            <Route path="/learning/data-engineering/module-2" element={<Navigate to="/learning/data-engineering/python" replace />} />
            <Route path="/learn/data-engineering/python" element={<Navigate to="/learning/data-engineering/python" replace />} />
            <Route path="/learning/data-engineering/sql" element={<DataEngineeringSql />} />
            <Route path="/learning/data-engineering/sql-databases" element={<Navigate to="/learning/data-engineering/sql" replace />} />
            <Route path="/learning/data-engineering/module-3" element={<Navigate to="/learning/data-engineering/sql" replace />} />
            <Route path="/learn/data-engineering/sql" element={<Navigate to="/learning/data-engineering/sql" replace />} />
            <Route path="/learning/data-engineering/data-modeling" element={<DataEngineeringModeling />} />
            <Route path="/learning/data-engineering/modeling" element={<Navigate to="/learning/data-engineering/data-modeling" replace />} />
            <Route path="/learning/data-engineering/module-4" element={<Navigate to="/learning/data-engineering/data-modeling" replace />} />
            <Route path="/learn/data-engineering/data-modeling" element={<Navigate to="/learning/data-engineering/data-modeling" replace />} />
            <Route path="/learning/data-engineering/internals" element={<DataEngineeringInternals />} />
            <Route path="/learning/data-engineering/database-internals" element={<Navigate to="/learning/data-engineering/internals" replace />} />
            <Route path="/learning/data-engineering/module-5" element={<Navigate to="/learning/data-engineering/internals" replace />} />
            <Route path="/learn/data-engineering/internals" element={<Navigate to="/learning/data-engineering/internals" replace />} />
            <Route path="/learning/data-engineering/data-formats" element={<DataEngineeringFormats />} />
            <Route path="/learning/data-engineering/formats" element={<Navigate to="/learning/data-engineering/data-formats" replace />} />
            <Route path="/learning/data-engineering/module-6" element={<Navigate to="/learning/data-engineering/data-formats" replace />} />
            <Route path="/learn/data-engineering/data-formats" element={<Navigate to="/learning/data-engineering/data-formats" replace />} />
            <Route path="/learning/data-engineering/data-warehousing" element={<DataEngineeringWarehousing />} />
            <Route path="/learning/data-engineering/warehousing" element={<Navigate to="/learning/data-engineering/data-warehousing" replace />} />
            <Route path="/learning/data-engineering/module-7" element={<Navigate to="/learning/data-engineering/data-warehousing" replace />} />
            <Route path="/learn/data-engineering/data-warehousing" element={<Navigate to="/learning/data-engineering/data-warehousing" replace />} />
            <Route path="/learning/data-engineering/lakehouse" element={<DataEngineeringLakehouse />} />
            <Route path="/learning/data-engineering/data-lakes" element={<Navigate to="/learning/data-engineering/lakehouse" replace />} />
            <Route path="/learning/data-engineering/module-8" element={<Navigate to="/learning/data-engineering/lakehouse" replace />} />
            <Route path="/learn/data-engineering/lakehouse" element={<Navigate to="/learning/data-engineering/lakehouse" replace />} />
            <Route path="/learning/data-engineering/ingestion-cdc" element={<DataEngineeringIngestion />} />
            <Route path="/learning/data-engineering/ingestion" element={<Navigate to="/learning/data-engineering/ingestion-cdc" replace />} />
            <Route path="/learning/data-engineering/cdc" element={<Navigate to="/learning/data-engineering/ingestion-cdc" replace />} />
            <Route path="/learning/data-engineering/module-9" element={<Navigate to="/learning/data-engineering/ingestion-cdc" replace />} />
            <Route path="/learn/data-engineering/ingestion-cdc" element={<Navigate to="/learning/data-engineering/ingestion-cdc" replace />} />
            <Route path="/learning/data-engineering/etl-batch" element={<DataEngineeringEtlBatch />} />
            <Route path="/learning/data-engineering/etl" element={<Navigate to="/learning/data-engineering/etl-batch" replace />} />
            <Route path="/learning/data-engineering/elt" element={<Navigate to="/learning/data-engineering/etl-batch" replace />} />
            <Route path="/learning/data-engineering/batch" element={<Navigate to="/learning/data-engineering/etl-batch" replace />} />
            <Route path="/learning/data-engineering/module-10" element={<Navigate to="/learning/data-engineering/etl-batch" replace />} />
            <Route path="/learn/data-engineering/etl-batch" element={<Navigate to="/learning/data-engineering/etl-batch" replace />} />
            <Route path="/learning/data-engineering/spark-processing" element={<DataEngineeringSpark />} />
            <Route path="/learning/data-engineering/airflow-orchestration" element={<DataEngineeringAirflow />} />
            <Route path="/learning/data-engineering/analytics-engineering-dbt" element={<DataEngineeringDbt />} />
            <Route path="/learning/data-engineering/dbt" element={<Navigate to="/learning/data-engineering/analytics-engineering-dbt" replace />} />
            <Route path="/learning/data-engineering/analytics-engineering" element={<Navigate to="/learning/data-engineering/analytics-engineering-dbt" replace />} />
            <Route path="/learning/data-engineering/module-13" element={<Navigate to="/learning/data-engineering/analytics-engineering-dbt" replace />} />
            <Route path="/learn/data-engineering/analytics-engineering-dbt" element={<Navigate to="/learning/data-engineering/analytics-engineering-dbt" replace />} />
            <Route path="/learning/data-engineering/data-quality-lineage" element={<DataEngineeringQuality />} />
            <Route path="/learning/data-engineering/data-quality" element={<Navigate to="/learning/data-engineering/data-quality-lineage" replace />} />
            <Route path="/learning/data-engineering/quality" element={<Navigate to="/learning/data-engineering/data-quality-lineage" replace />} />
            <Route path="/learning/data-engineering/metadata-lineage" element={<Navigate to="/learning/data-engineering/data-quality-lineage" replace />} />
            <Route path="/learning/data-engineering/module-14" element={<Navigate to="/learning/data-engineering/data-quality-lineage" replace />} />
            <Route path="/learn/data-engineering/data-quality-lineage" element={<Navigate to="/learning/data-engineering/data-quality-lineage" replace />} />
            <Route path="/learning/data-engineering/distributed-systems" element={<DataEngineeringDistributed />} />
            <Route path="/learning/data-engineering/distributed" element={<Navigate to="/learning/data-engineering/distributed-systems" replace />} />
            <Route path="/learning/data-engineering/systems" element={<Navigate to="/learning/data-engineering/distributed-systems" replace />} />
            <Route path="/learning/data-engineering/module-15" element={<Navigate to="/learning/data-engineering/distributed-systems" replace />} />
            <Route path="/learn/data-engineering/distributed-systems" element={<Navigate to="/learning/data-engineering/distributed-systems" replace />} />
            <Route path="/learning/data-engineering/kafka-event-driven" element={<DataEngineeringKafka />} />
            <Route path="/learning/data-engineering/kafka" element={<Navigate to="/learning/data-engineering/kafka-event-driven" replace />} />
            <Route path="/learning/data-engineering/event-driven" element={<Navigate to="/learning/data-engineering/kafka-event-driven" replace />} />
            <Route path="/learning/data-engineering/streaming" element={<Navigate to="/learning/data-engineering/kafka-event-driven" replace />} />
            <Route path="/learning/data-engineering/module-16" element={<Navigate to="/learning/data-engineering/kafka-event-driven" replace />} />
            <Route path="/learn/data-engineering/kafka-event-driven" element={<Navigate to="/learning/data-engineering/kafka-event-driven" replace />} />
            <Route path="/learning/data-engineering/stream-processing" element={<DataEngineeringStreamProcessing />} />
            <Route path="/learning/data-engineering/streaming-analytics" element={<Navigate to="/learning/data-engineering/stream-processing" replace />} />
            <Route path="/learning/data-engineering/flink" element={<Navigate to="/learning/data-engineering/stream-processing" replace />} />
            <Route path="/learning/data-engineering/module-17" element={<Navigate to="/learning/data-engineering/stream-processing" replace />} />
            <Route path="/learn/data-engineering/stream-processing" element={<Navigate to="/learning/data-engineering/stream-processing" replace />} />
            <Route path="/learning/data-engineering/cloud-data-engineering" element={<DataEngineeringCloud />} />
            <Route path="/learning/data-engineering/cloud" element={<Navigate to="/learning/data-engineering/cloud-data-engineering" replace />} />
            <Route path="/learning/data-engineering/aws" element={<Navigate to="/learning/data-engineering/cloud-data-engineering" replace />} />
            <Route path="/learning/data-engineering/cloud-platforms" element={<Navigate to="/learning/data-engineering/cloud-data-engineering" replace />} />
            <Route path="/learning/data-engineering/module-18" element={<Navigate to="/learning/data-engineering/cloud-data-engineering" replace />} />
            <Route path="/learn/data-engineering/cloud-data-engineering" element={<Navigate to="/learning/data-engineering/cloud-data-engineering" replace />} />
            <Route path="/learning/data-engineering/dataops-cicd" element={<DataEngineeringDataOps />} />
            <Route path="/learning/data-engineering/dataops" element={<Navigate to="/learning/data-engineering/dataops-cicd" replace />} />
            <Route path="/learning/data-engineering/docker" element={<Navigate to="/learning/data-engineering/dataops-cicd" replace />} />
            <Route path="/learning/data-engineering/terraform" element={<Navigate to="/learning/data-engineering/dataops-cicd" replace />} />
            <Route path="/learning/data-engineering/module-19" element={<Navigate to="/learning/data-engineering/dataops-cicd" replace />} />
            <Route path="/learn/data-engineering/dataops-cicd" element={<Navigate to="/learning/data-engineering/dataops-cicd" replace />} />
            <Route path="/learning/data-engineering/data-security-governance" element={<DataEngineeringSecurity />} />
            <Route path="/learning/data-engineering/security" element={<Navigate to="/learning/data-engineering/data-security-governance" replace />} />
            <Route path="/learning/data-engineering/governance" element={<Navigate to="/learning/data-engineering/data-security-governance" replace />} />
            <Route path="/learning/data-engineering/privacy" element={<Navigate to="/learning/data-engineering/data-security-governance" replace />} />
            <Route path="/learning/data-engineering/data-privacy" element={<Navigate to="/learning/data-engineering/data-security-governance" replace />} />
            <Route path="/learning/data-engineering/module-20" element={<Navigate to="/learning/data-engineering/data-security-governance" replace />} />
            <Route path="/learn/data-engineering/data-security-governance" element={<Navigate to="/learning/data-engineering/data-security-governance" replace />} />
            <Route path="/learning/data-engineering/data-reliability-observability" element={<DataEngineeringReliability />} />
            <Route path="/learning/data-engineering/observability" element={<Navigate to="/learning/data-engineering/data-reliability-observability" replace />} />
            <Route path="/learning/data-engineering/reliability" element={<Navigate to="/learning/data-engineering/data-reliability-observability" replace />} />
            <Route path="/learning/data-engineering/performance-optimization" element={<Navigate to="/learning/data-engineering/data-reliability-observability" replace />} />
            <Route path="/learning/data-engineering/module-21" element={<Navigate to="/learning/data-engineering/data-reliability-observability" replace />} />
            <Route path="/learn/data-engineering/data-reliability-observability" element={<Navigate to="/learning/data-engineering/data-reliability-observability" replace />} />
            <Route path="/learning/data-engineering/data-products-ai-serving" element={<DataEngineeringDataProducts />} />
            <Route path="/learning/data-engineering/data-products" element={<Navigate to="/learning/data-engineering/data-products-ai-serving" replace />} />
            <Route path="/learning/data-engineering/ai-data-engineering" element={<Navigate to="/learning/data-engineering/data-products-ai-serving" replace />} />
            <Route path="/learning/data-engineering/data-mesh" element={<Navigate to="/learning/data-engineering/data-products-ai-serving" replace />} />
            <Route path="/learning/data-engineering/module-22" element={<Navigate to="/learning/data-engineering/data-products-ai-serving" replace />} />
            <Route path="/learn/data-engineering/data-products-ai-serving" element={<Navigate to="/learning/data-engineering/data-products-ai-serving" replace />} />
            <Route path="/learning/data-engineering/system-design-capstone" element={<DataEngineeringSystemDesign />} />
            <Route path="/learning/data-engineering/system-design" element={<Navigate to="/learning/data-engineering/system-design-capstone" replace />} />
            <Route path="/learning/data-engineering/capstone" element={<Navigate to="/learning/data-engineering/system-design-capstone" replace />} />
            <Route path="/learning/data-engineering/final-capstone" element={<Navigate to="/learning/data-engineering/system-design-capstone" replace />} />
            <Route path="/learning/data-engineering/module-23" element={<Navigate to="/learning/data-engineering/system-design-capstone" replace />} />
            <Route path="/learn/data-engineering/system-design-capstone" element={<Navigate to="/learning/data-engineering/system-design-capstone" replace />} />
            <Route path="/learning/data-engineering/airflow" element={<Navigate to="/learning/data-engineering/airflow-orchestration" replace />} />
            <Route path="/learning/data-engineering/orchestration" element={<Navigate to="/learning/data-engineering/airflow-orchestration" replace />} />
            <Route path="/learning/data-engineering/dagster" element={<Navigate to="/learning/data-engineering/airflow-orchestration" replace />} />
            <Route path="/learning/data-engineering/module-12" element={<Navigate to="/learning/data-engineering/airflow-orchestration" replace />} />
            <Route path="/learn/data-engineering/airflow-orchestration" element={<Navigate to="/learning/data-engineering/airflow-orchestration" replace />} />
            <Route path="/learning/data-engineering/spark" element={<Navigate to="/learning/data-engineering/spark-processing" replace />} />
            <Route path="/learning/data-engineering/pyspark" element={<Navigate to="/learning/data-engineering/spark-processing" replace />} />
            <Route path="/learning/data-engineering/module-11" element={<Navigate to="/learning/data-engineering/spark-processing" replace />} />
            <Route path="/learn/data-engineering/spark-processing" element={<Navigate to="/learning/data-engineering/spark-processing" replace />} />

            {/* MACHINE LEARNING ROUTES */}
            <Route path="/learning/machine-learning" element={<Navigate to="/courses/machine-learning" replace />} />
            <Route path="/learning/machine-learning/intro" element={<MachineLearningIntro />} />
            <Route path="/learning/machine-learning/module-1" element={<Navigate to="/learning/machine-learning/intro" replace />} />
            <Route path="/learning/machine-learning/environment-workflow" element={<Navigate to="/learning/machine-learning/intro" replace />} />
            <Route path="/learning/machine-learning/numpy" element={<MachineLearningNumpy />} />
            <Route path="/learning/machine-learning/module-2" element={<Navigate to="/learning/machine-learning/numpy" replace />} />
            <Route path="/learning/machine-learning/numerical-computing" element={<Navigate to="/learning/machine-learning/numpy" replace />} />
            <Route path="/learning/ml/numpy" element={<Navigate to="/learning/machine-learning/numpy" replace />} />
            <Route path="/learning/ml/module-2" element={<Navigate to="/learning/machine-learning/numpy" replace />} />
            <Route path="/courses/machine-learning/numpy" element={<Navigate to="/learning/machine-learning/numpy" replace />} />
            <Route path="/learning/machine-learning/pandas" element={<MachineLearningPandas />} />
            <Route path="/learning/machine-learning/module-3" element={<Navigate to="/learning/machine-learning/pandas" replace />} />
            <Route path="/learning/machine-learning/data-analysis" element={<Navigate to="/learning/machine-learning/pandas" replace />} />
            <Route path="/learning/ml/pandas" element={<Navigate to="/learning/machine-learning/pandas" replace />} />
            <Route path="/learning/ml/module-3" element={<Navigate to="/learning/machine-learning/pandas" replace />} />
            <Route path="/courses/machine-learning/pandas" element={<Navigate to="/learning/machine-learning/pandas" replace />} />
            <Route path="/learning/machine-learning/eda" element={<MachineLearningEda />} />
            <Route path="/learning/machine-learning/visualization" element={<Navigate to="/learning/machine-learning/eda" replace />} />
            <Route path="/learning/machine-learning/module-4" element={<Navigate to="/learning/machine-learning/eda" replace />} />
            <Route path="/learning/ml/eda" element={<Navigate to="/learning/machine-learning/eda" replace />} />
            <Route path="/learning/ml/module-4" element={<Navigate to="/learning/machine-learning/eda" replace />} />
            <Route path="/courses/machine-learning/eda" element={<Navigate to="/learning/machine-learning/eda" replace />} />
            <Route path="/learning/machine-learning/regression" element={<MachineLearningRegression />} />
            <Route path="/learning/machine-learning/linear-models" element={<Navigate to="/learning/machine-learning/regression" replace />} />
            <Route path="/learning/machine-learning/module-5" element={<Navigate to="/learning/machine-learning/regression" replace />} />
            <Route path="/learning/ml/regression" element={<Navigate to="/learning/machine-learning/regression" replace />} />
            <Route path="/learning/ml/module-5" element={<Navigate to="/learning/machine-learning/regression" replace />} />
            <Route path="/courses/machine-learning/regression" element={<Navigate to="/learning/machine-learning/regression" replace />} />
            <Route path="/learning/machine-learning/advanced-regression" element={<MachineLearningAdvancedRegression />} />
            <Route path="/learning/machine-learning/regularization" element={<Navigate to="/learning/machine-learning/advanced-regression" replace />} />
            <Route path="/learning/machine-learning/module-6" element={<Navigate to="/learning/machine-learning/advanced-regression" replace />} />
            <Route path="/learning/ml/advanced-regression" element={<Navigate to="/learning/machine-learning/advanced-regression" replace />} />
            <Route path="/learning/ml/module-6" element={<Navigate to="/learning/machine-learning/advanced-regression" replace />} />
            <Route path="/courses/machine-learning/advanced-regression" element={<Navigate to="/learning/machine-learning/advanced-regression" replace />} />
            <Route path="/learning/machine-learning/classification" element={<MachineLearningClassification />} />
            <Route path="/learning/machine-learning/logistic-regression" element={<Navigate to="/learning/machine-learning/classification" replace />} />
            <Route path="/learning/machine-learning/module-7" element={<Navigate to="/learning/machine-learning/classification" replace />} />
            <Route path="/learning/ml/classification" element={<Navigate to="/learning/machine-learning/classification" replace />} />
            <Route path="/learning/ml/module-7" element={<Navigate to="/learning/machine-learning/classification" replace />} />
            <Route path="/courses/machine-learning/classification" element={<Navigate to="/learning/machine-learning/classification" replace />} />
            <Route path="/learning/machine-learning/decision-trees" element={<MachineLearningDecisionTrees />} />
            <Route path="/learning/machine-learning/trees" element={<Navigate to="/learning/machine-learning/decision-trees" replace />} />
            <Route path="/learning/machine-learning/module-8" element={<Navigate to="/learning/machine-learning/decision-trees" replace />} />
            <Route path="/learning/ml/decision-trees" element={<Navigate to="/learning/machine-learning/decision-trees" replace />} />
            <Route path="/learning/ml/module-8" element={<Navigate to="/learning/machine-learning/decision-trees" replace />} />
            <Route path="/courses/machine-learning/decision-trees" element={<Navigate to="/learning/machine-learning/decision-trees" replace />} />
            <Route path="/learning/machine-learning/ensemble-learning" element={<MachineLearningEnsemble />} />
            <Route path="/learning/machine-learning/boosting" element={<Navigate to="/learning/machine-learning/ensemble-learning" replace />} />
            <Route path="/learning/machine-learning/module-9" element={<Navigate to="/learning/machine-learning/ensemble-learning" replace />} />
            <Route path="/learning/ml/ensemble-learning" element={<Navigate to="/learning/machine-learning/ensemble-learning" replace />} />
            <Route path="/learning/ml/module-9" element={<Navigate to="/learning/machine-learning/ensemble-learning" replace />} />
            <Route path="/courses/machine-learning/ensemble-learning" element={<Navigate to="/learning/machine-learning/ensemble-learning" replace />} />
            <Route path="/learning/machine-learning/svm" element={<MachineLearningSVM />} />
            <Route path="/learning/machine-learning/support-vector-machines" element={<Navigate to="/learning/machine-learning/svm" replace />} />
            <Route path="/learning/machine-learning/module-10" element={<Navigate to="/learning/machine-learning/svm" replace />} />
            <Route path="/learning/ml/svm" element={<Navigate to="/learning/machine-learning/svm" replace />} />
            <Route path="/learning/ml/module-10" element={<Navigate to="/learning/machine-learning/svm" replace />} />
            <Route path="/courses/machine-learning/svm" element={<Navigate to="/learning/machine-learning/svm" replace />} />
            <Route path="/learning/machine-learning/knn-naive-bayes" element={<MachineLearningKNNNaiveBayes />} />
            <Route path="/learning/machine-learning/knn" element={<Navigate to="/learning/machine-learning/knn-naive-bayes" replace />} />
            <Route path="/learning/machine-learning/naive-bayes" element={<Navigate to="/learning/machine-learning/knn-naive-bayes" replace />} />
            <Route path="/learning/machine-learning/module-11" element={<Navigate to="/learning/machine-learning/knn-naive-bayes" replace />} />
            <Route path="/learning/ml/knn-naive-bayes" element={<Navigate to="/learning/machine-learning/knn-naive-bayes" replace />} />
            <Route path="/learning/ml/module-11" element={<Navigate to="/learning/machine-learning/knn-naive-bayes" replace />} />
            <Route path="/courses/machine-learning/knn-naive-bayes" element={<Navigate to="/learning/machine-learning/knn-naive-bayes" replace />} />
            <Route path="/learning/machine-learning/model-evaluation" element={<MachineLearningModelEvaluation />} />
            <Route path="/learning/machine-learning/cross-validation" element={<Navigate to="/learning/machine-learning/model-evaluation" replace />} />
            <Route path="/learning/machine-learning/module-12" element={<Navigate to="/learning/machine-learning/model-evaluation" replace />} />
            <Route path="/learning/ml/model-evaluation" element={<Navigate to="/learning/machine-learning/model-evaluation" replace />} />
            <Route path="/learning/ml/module-12" element={<Navigate to="/learning/machine-learning/model-evaluation" replace />} />
            <Route path="/courses/machine-learning/model-evaluation" element={<Navigate to="/learning/machine-learning/model-evaluation" replace />} />
            <Route path="/learning/machine-learning/feature-engineering" element={<MachineLearningFeatureEngineering />} />
            <Route path="/learning/machine-learning/preprocessing" element={<Navigate to="/learning/machine-learning/feature-engineering" replace />} />
            <Route path="/learning/machine-learning/module-13" element={<Navigate to="/learning/machine-learning/feature-engineering" replace />} />
            <Route path="/learning/ml/feature-engineering" element={<Navigate to="/learning/machine-learning/feature-engineering" replace />} />
            <Route path="/learning/ml/module-13" element={<Navigate to="/learning/machine-learning/feature-engineering" replace />} />
            <Route path="/courses/machine-learning/feature-engineering" element={<Navigate to="/learning/machine-learning/feature-engineering" replace />} />
            <Route path="/learning/machine-learning/ml-pipelines" element={<MachineLearningPipelines />} />
            <Route path="/learning/machine-learning/pipelines" element={<Navigate to="/learning/machine-learning/ml-pipelines" replace />} />
            <Route path="/learning/machine-learning/module-14" element={<Navigate to="/learning/machine-learning/ml-pipelines" replace />} />
            <Route path="/learning/ml/ml-pipelines" element={<Navigate to="/learning/machine-learning/ml-pipelines" replace />} />
            <Route path="/learning/ml/module-14" element={<Navigate to="/learning/machine-learning/ml-pipelines" replace />} />
            <Route path="/courses/machine-learning/ml-pipelines" element={<Navigate to="/learning/machine-learning/ml-pipelines" replace />} />
            <Route path="/learning/machine-learning/unsupervised-clustering" element={<MachineLearningClustering />} />
            <Route path="/learning/machine-learning/clustering" element={<Navigate to="/learning/machine-learning/unsupervised-clustering" replace />} />
            <Route path="/learning/machine-learning/module-15" element={<Navigate to="/learning/machine-learning/unsupervised-clustering" replace />} />
            <Route path="/learning/ml/unsupervised-clustering" element={<Navigate to="/learning/machine-learning/unsupervised-clustering" replace />} />
            <Route path="/learning/ml/clustering" element={<Navigate to="/learning/machine-learning/unsupervised-clustering" replace />} />
            <Route path="/learning/ml/module-15" element={<Navigate to="/learning/machine-learning/unsupervised-clustering" replace />} />
            <Route path="/courses/machine-learning/unsupervised-clustering" element={<Navigate to="/learning/machine-learning/unsupervised-clustering" replace />} />
            <Route path="/courses/machine-learning/clustering" element={<Navigate to="/learning/machine-learning/unsupervised-clustering" replace />} />
            <Route path="/learning/machine-learning/dimensionality-reduction" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/learning/machine-learning/pca" element={<Navigate to="/learning/machine-learning/dimensionality-reduction" replace />} />
            <Route path="/learning/machine-learning/module-16" element={<Navigate to="/learning/machine-learning/dimensionality-reduction" replace />} />
            <Route path="/learning/ml/dimensionality-reduction" element={<Navigate to="/learning/machine-learning/dimensionality-reduction" replace />} />
            <Route path="/learning/ml/pca" element={<Navigate to="/learning/machine-learning/dimensionality-reduction" replace />} />
            <Route path="/learning/ml/module-16" element={<Navigate to="/learning/machine-learning/dimensionality-reduction" replace />} />
            <Route path="/courses/machine-learning/dimensionality-reduction" element={<Navigate to="/learning/machine-learning/dimensionality-reduction" replace />} />
            <Route path="/courses/machine-learning/pca" element={<Navigate to="/learning/machine-learning/dimensionality-reduction" replace />} />
            <Route path="/learning/machine-learning/anomaly-detection" element={<MachineLearningAnomalyDetection />} />
            <Route path="/learning/machine-learning/imbalanced-learning" element={<Navigate to="/learning/machine-learning/anomaly-detection" replace />} />
            <Route path="/learning/machine-learning/module-17" element={<Navigate to="/learning/machine-learning/anomaly-detection" replace />} />
            <Route path="/learning/ml/anomaly-detection" element={<Navigate to="/learning/machine-learning/anomaly-detection" replace />} />
            <Route path="/learning/ml/imbalanced-learning" element={<Navigate to="/learning/machine-learning/anomaly-detection" replace />} />
            <Route path="/learning/ml/module-17" element={<Navigate to="/learning/machine-learning/anomaly-detection" replace />} />
            <Route path="/courses/machine-learning/anomaly-detection" element={<Navigate to="/learning/machine-learning/anomaly-detection" replace />} />
            <Route path="/courses/machine-learning/imbalanced-learning" element={<Navigate to="/learning/machine-learning/anomaly-detection" replace />} />
            <Route path="/learning/machine-learning/recommendation-systems" element={<MachineLearningRecommendationSystems />} />
            <Route path="/learning/machine-learning/recommenders" element={<Navigate to="/learning/machine-learning/recommendation-systems" replace />} />
            <Route path="/learning/machine-learning/recommender-systems" element={<Navigate to="/learning/machine-learning/recommendation-systems" replace />} />
            <Route path="/learning/machine-learning/module-18" element={<Navigate to="/learning/machine-learning/recommendation-systems" replace />} />
            <Route path="/learning/ml/recommendation-systems" element={<Navigate to="/learning/machine-learning/recommendation-systems" replace />} />
            <Route path="/learning/ml/recommenders" element={<Navigate to="/learning/machine-learning/recommendation-systems" replace />} />
            <Route path="/learning/ml/module-18" element={<Navigate to="/learning/machine-learning/recommendation-systems" replace />} />
            <Route path="/courses/machine-learning/recommendation-systems" element={<Navigate to="/learning/machine-learning/recommendation-systems" replace />} />
            <Route path="/courses/machine-learning/recommenders" element={<Navigate to="/learning/machine-learning/recommendation-systems" replace />} />
            <Route path="/learning/machine-learning/time-series-forecasting" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/machine-learning/time-series" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/learning/machine-learning/forecasting" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/learning/machine-learning/module-19" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/learning/ml/time-series-forecasting" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/learning/ml/time-series" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/learning/ml/forecasting" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/learning/ml/module-19" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/courses/machine-learning/time-series-forecasting" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/courses/machine-learning/time-series" element={<Navigate to="/learning/machine-learning/time-series-forecasting" replace />} />
            <Route path="/learning/machine-learning/probabilistic-machine-learning" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/machine-learning/bayesian-methods" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/learning/machine-learning/probabilistic-ml" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/learning/machine-learning/bayesian-ml" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/learning/machine-learning/module-20" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/learning/ml/probabilistic-machine-learning" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/learning/ml/bayesian-methods" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/learning/ml/probabilistic-ml" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/learning/ml/module-20" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/courses/machine-learning/probabilistic-machine-learning" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/courses/machine-learning/bayesian-methods" element={<Navigate to="/learning/machine-learning/probabilistic-machine-learning" replace />} />
            <Route path="/learning/machine-learning/advanced-statistical-learning" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/machine-learning/statistical-learning" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/learning/machine-learning/ml-research" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/learning/machine-learning/module-21" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/learning/ml/advanced-statistical-learning" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/learning/ml/statistical-learning" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/learning/ml/ml-research" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/learning/ml/module-21" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/courses/machine-learning/advanced-statistical-learning" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/courses/machine-learning/statistical-learning" element={<Navigate to="/learning/machine-learning/advanced-statistical-learning" replace />} />
            <Route path="/learning/machine-learning/hyperparameter-optimization-xai" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/machine-learning/hyperparameter-optimization" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/learning/machine-learning/explainable-ai" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/learning/machine-learning/xai" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/learning/machine-learning/model-calibration" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/learning/machine-learning/module-22" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/learning/ml/hyperparameter-optimization-xai" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/learning/ml/explainable-ai" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/learning/ml/module-22" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/courses/machine-learning/hyperparameter-optimization-xai" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/courses/machine-learning/explainable-ai" element={<Navigate to="/learning/machine-learning/hyperparameter-optimization-xai" replace />} />
            <Route path="/learning/machine-learning/real-world-ml-case-studies" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/machine-learning/ml-engineering" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/learning/machine-learning/case-studies" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/learning/machine-learning/module-23" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/learning/ml/real-world-ml-case-studies" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/learning/ml/ml-engineering" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/learning/ml/case-studies" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/learning/ml/module-23" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/courses/machine-learning/real-world-ml-case-studies" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/courses/machine-learning/case-studies" element={<Navigate to="/learning/machine-learning/real-world-ml-case-studies" replace />} />
            <Route path="/learning/machine-learning/final-capstone" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/machine-learning/capstone" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/learning/machine-learning/interview-mastery" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/learning/machine-learning/ml-capstone-interview-mastery" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/learning/machine-learning/module-24" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/learning/ml/final-capstone" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/learning/ml/capstone" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/learning/ml/interview-mastery" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/learning/ml/module-24" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/courses/machine-learning/final-capstone" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/courses/machine-learning/capstone" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/courses/machine-learning/interview-mastery" element={<Navigate to="/learning/machine-learning/final-capstone" replace />} />
            <Route path="/courses/machine-learning" element={<MachineLearningIntro />} />
            <Route path="/learn/machine-learning" element={<Navigate to="/learning/machine-learning/intro" replace />} />
            <Route path="/learning/ml" element={<Navigate to="/learning/machine-learning/intro" replace />} />
            <Route path="/learning/ml/module-1" element={<Navigate to="/learning/machine-learning/intro" replace />} />
            <Route path="/courses/ml" element={<Navigate to="/learning/machine-learning/intro" replace />} />

            {/* BACKEND ENGINEERING ROUTES */}
            <Route path="/learning/backend-engineering" element={<Navigate to="/courses/backend-engineering" replace />} />
            <Route path="/learning/backend-engineering/intro" element={<Navigate to="/learning/backend-engineering/foundations" replace />} />
            <Route path="/learning/backend-engineering/module-1" element={<Navigate to="/learning/backend-engineering/foundations" replace />} />
            <Route path="/learning/backend-engineering/foundations" element={<BackendFoundations />} />
            <Route path="/courses/backend-engineering" element={<BackendFoundations />} />
            <Route path="/learn/backend-engineering" element={<Navigate to="/learning/backend-engineering/foundations" replace />} />
            <Route path="/learning/backend" element={<Navigate to="/learning/backend-engineering/foundations" replace />} />
            <Route path="/learning/backend/module-1" element={<Navigate to="/learning/backend-engineering/foundations" replace />} />
            <Route path="/learning/backend/foundations" element={<Navigate to="/learning/backend-engineering/foundations" replace />} />
            <Route path="/courses/backend" element={<Navigate to="/learning/backend-engineering/foundations" replace />} />
            <Route path="/learning/backend-engineering/http-api-design" element={<BackendHttpApiDesign />} />
            <Route path="/learning/backend-engineering/module-2" element={<Navigate to="/learning/backend-engineering/http-api-design" replace />} />
            <Route path="/courses/backend-engineering/http-api-design" element={<Navigate to="/learning/backend-engineering/http-api-design" replace />} />
            <Route path="/learning/backend/http-api-design" element={<Navigate to="/learning/backend-engineering/http-api-design" replace />} />
            <Route path="/learning/backend/module-2" element={<Navigate to="/learning/backend-engineering/http-api-design" replace />} />
            <Route path="/learning/backend-engineering/spring-boot" element={<BackendSpringBoot />} />
            <Route path="/learning/backend-engineering/module-3" element={<Navigate to="/learning/backend-engineering/spring-boot" replace />} />
            <Route path="/courses/backend-engineering/spring-boot" element={<Navigate to="/learning/backend-engineering/spring-boot" replace />} />
            <Route path="/learning/backend/spring-boot" element={<Navigate to="/learning/backend-engineering/spring-boot" replace />} />
            <Route path="/learning/backend/module-3" element={<Navigate to="/learning/backend-engineering/spring-boot" replace />} />
            <Route path="/learning/backend-engineering/database-persistence" element={<BackendDatabasePersistence />} />
            <Route path="/learning/backend-engineering/module-4" element={<Navigate to="/learning/backend-engineering/database-persistence" replace />} />
            <Route path="/courses/backend-engineering/database-persistence" element={<Navigate to="/learning/backend-engineering/database-persistence" replace />} />
            <Route path="/learning/backend/database-persistence" element={<Navigate to="/learning/backend-engineering/database-persistence" replace />} />
            <Route path="/learning/backend/module-4" element={<Navigate to="/learning/backend-engineering/database-persistence" replace />} />
            <Route path="/learning/backend-engineering/auth-security" element={<BackendAuthSecurity />} />
            <Route path="/learning/backend-engineering/module-5" element={<Navigate to="/learning/backend-engineering/auth-security" replace />} />
            <Route path="/courses/backend-engineering/auth-security" element={<Navigate to="/learning/backend-engineering/auth-security" replace />} />
            <Route path="/learning/backend/auth-security" element={<Navigate to="/learning/backend-engineering/auth-security" replace />} />
            <Route path="/learning/backend/module-5" element={<Navigate to="/learning/backend-engineering/auth-security" replace />} />
            <Route path="/learning/backend-engineering/validation-reliability" element={<BackendValidationReliability />} />
            <Route path="/learning/backend-engineering/module-6" element={<Navigate to="/learning/backend-engineering/validation-reliability" replace />} />
            <Route path="/courses/backend-engineering/validation-reliability" element={<Navigate to="/learning/backend-engineering/validation-reliability" replace />} />
            <Route path="/learning/backend/validation-reliability" element={<Navigate to="/learning/backend-engineering/validation-reliability" replace />} />
            <Route path="/learning/backend/module-6" element={<Navigate to="/learning/backend-engineering/validation-reliability" replace />} />
            <Route path="/learning/backend-engineering/caching-async-messaging" element={<BackendCachingAsync />} />
            <Route path="/learning/backend-engineering/module-7" element={<Navigate to="/learning/backend-engineering/caching-async-messaging" replace />} />
            <Route path="/courses/backend-engineering/caching-async-messaging" element={<Navigate to="/learning/backend-engineering/caching-async-messaging" replace />} />
            <Route path="/learning/backend/caching-async-messaging" element={<Navigate to="/learning/backend-engineering/caching-async-messaging" replace />} />
            <Route path="/learning/backend/module-7" element={<Navigate to="/learning/backend-engineering/caching-async-messaging" replace />} />
            <Route path="/learning/backend-engineering/testing-quality" element={<BackendTestingQuality />} />
            <Route path="/learning/backend-engineering/module-8" element={<Navigate to="/learning/backend-engineering/testing-quality" replace />} />
            <Route path="/courses/backend-engineering/testing-quality" element={<Navigate to="/learning/backend-engineering/testing-quality" replace />} />
            <Route path="/learning/backend/testing-quality" element={<Navigate to="/learning/backend-engineering/testing-quality" replace />} />
            <Route path="/learning/backend/module-8" element={<Navigate to="/learning/backend-engineering/testing-quality" replace />} />
            <Route path="/learning/backend-engineering/api-security" element={<BackendApiSecurity />} />
            <Route path="/learning/backend-engineering/module-9" element={<Navigate to="/learning/backend-engineering/api-security" replace />} />
            <Route path="/courses/backend-engineering/api-security" element={<Navigate to="/learning/backend-engineering/api-security" replace />} />
            <Route path="/learning/backend/api-security" element={<Navigate to="/learning/backend-engineering/api-security" replace />} />
            <Route path="/learning/backend/module-9" element={<Navigate to="/learning/backend-engineering/api-security" replace />} />
            <Route path="/learning/backend-engineering/production-observability" element={<BackendProductionObservability />} />
            <Route path="/learning/backend-engineering/module-10" element={<Navigate to="/learning/backend-engineering/production-observability" replace />} />
            <Route path="/courses/backend-engineering/production-observability" element={<Navigate to="/learning/backend-engineering/production-observability" replace />} />
            <Route path="/learning/backend/production-observability" element={<Navigate to="/learning/backend-engineering/production-observability" replace />} />
            <Route path="/learning/backend/module-10" element={<Navigate to="/learning/backend-engineering/production-observability" replace />} />
            <Route path="/learning/backend-engineering/capstone-project" element={<BackendCapstone />} />
            <Route path="/learning/backend-engineering/capstone" element={<Navigate to="/learning/backend-engineering/capstone-project" replace />} />
            <Route path="/learning/backend-engineering/module-11" element={<Navigate to="/learning/backend-engineering/capstone-project" replace />} />
            <Route path="/courses/backend-engineering/capstone-project" element={<Navigate to="/learning/backend-engineering/capstone-project" replace />} />
            <Route path="/learning/backend/capstone-project" element={<Navigate to="/learning/backend-engineering/capstone-project" replace />} />
            <Route path="/learning/backend/module-11" element={<Navigate to="/learning/backend-engineering/capstone-project" replace />} />

            {/* FRONTEND ENGINEERING ROUTES */}
            <Route path="/learning/frontend-engineering" element={<Navigate to="/courses/frontend-engineering" replace />} />
            <Route path="/learning/frontend-engineering/web-architecture-foundations" element={<FrontendWebArchitecture />} />
            <Route path="/learning/frontend-engineering/module-1" element={<Navigate to="/learning/frontend-engineering/web-architecture-foundations" replace />} />
            <Route path="/courses/frontend-engineering" element={<FrontendWebArchitecture />} />
            <Route path="/learning/frontend" element={<Navigate to="/learning/frontend-engineering/web-architecture-foundations" replace />} />
            <Route path="/learning/frontend/module-1" element={<Navigate to="/learning/frontend-engineering/web-architecture-foundations" replace />} />
            <Route path="/learning/frontend-engineering/semantic-html" element={<FrontendSemanticHtml />} />
            <Route path="/learning/frontend-engineering/module-2" element={<Navigate to="/learning/frontend-engineering/semantic-html" replace />} />
            <Route path="/courses/frontend-engineering/semantic-html" element={<Navigate to="/learning/frontend-engineering/semantic-html" replace />} />
            <Route path="/learning/frontend/semantic-html" element={<Navigate to="/learning/frontend-engineering/semantic-html" replace />} />
            <Route path="/learning/frontend/module-2" element={<Navigate to="/learning/frontend-engineering/semantic-html" replace />} />
            <Route path="/learning/frontend-engineering/css-engineering-layout" element={<FrontendCssEngineering />} />
            <Route path="/learning/frontend-engineering/module-3" element={<Navigate to="/learning/frontend-engineering/css-engineering-layout" replace />} />
            <Route path="/courses/frontend-engineering/css-engineering-layout" element={<Navigate to="/learning/frontend-engineering/css-engineering-layout" replace />} />
            <Route path="/learning/frontend/css-engineering-layout" element={<Navigate to="/learning/frontend-engineering/css-engineering-layout" replace />} />
            <Route path="/learning/frontend/module-3" element={<Navigate to="/learning/frontend-engineering/css-engineering-layout" replace />} />
            <Route path="/learning/frontend-engineering/responsive-accessibility-ui" element={<FrontendResponsiveUi />} />
            <Route path="/learning/frontend-engineering/module-4" element={<Navigate to="/learning/frontend-engineering/responsive-accessibility-ui" replace />} />
            <Route path="/courses/frontend-engineering/responsive-accessibility-ui" element={<Navigate to="/learning/frontend-engineering/responsive-accessibility-ui" replace />} />
            <Route path="/learning/frontend/responsive-accessibility-ui" element={<Navigate to="/learning/frontend-engineering/responsive-accessibility-ui" replace />} />
            <Route path="/learning/frontend/module-4" element={<Navigate to="/learning/frontend-engineering/responsive-accessibility-ui" replace />} />
            <Route path="/learning/frontend-engineering/modern-javascript" element={<FrontendModernJs />} />
            <Route path="/learning/frontend-engineering/module-5" element={<Navigate to="/learning/frontend-engineering/modern-javascript" replace />} />
            <Route path="/courses/frontend-engineering/modern-javascript" element={<Navigate to="/learning/frontend-engineering/modern-javascript" replace />} />
            <Route path="/learning/frontend/modern-javascript" element={<Navigate to="/learning/frontend-engineering/modern-javascript" replace />} />
            <Route path="/learning/frontend/module-5" element={<Navigate to="/learning/frontend-engineering/modern-javascript" replace />} />
            <Route path="/learning/frontend-engineering/browser-apis-async" element={<FrontendBrowserAsync />} />
            <Route path="/learning/frontend-engineering/module-6" element={<Navigate to="/learning/frontend-engineering/browser-apis-async" replace />} />
            <Route path="/courses/frontend-engineering/browser-apis-async" element={<Navigate to="/learning/frontend-engineering/browser-apis-async" replace />} />
            <Route path="/learning/frontend/browser-apis-async" element={<Navigate to="/learning/frontend-engineering/browser-apis-async" replace />} />
            <Route path="/learning/frontend/module-6" element={<Navigate to="/learning/frontend-engineering/browser-apis-async" replace />} />
            <Route path="/learning/frontend-engineering/typescript-scalable-frontend" element={<FrontendTypeScript />} />
            <Route path="/learning/frontend-engineering/module-7" element={<Navigate to="/learning/frontend-engineering/typescript-scalable-frontend" replace />} />
            <Route path="/courses/frontend-engineering/typescript-scalable-frontend" element={<Navigate to="/learning/frontend-engineering/typescript-scalable-frontend" replace />} />
            <Route path="/learning/frontend/typescript-scalable-frontend" element={<Navigate to="/learning/frontend-engineering/typescript-scalable-frontend" replace />} />
            <Route path="/learning/frontend/module-7" element={<Navigate to="/learning/frontend-engineering/typescript-scalable-frontend" replace />} />
            <Route path="/learning/frontend-engineering/react-fundamentals" element={<FrontendReactFundamentals />} />
            <Route path="/learning/frontend-engineering/module-8" element={<Navigate to="/learning/frontend-engineering/react-fundamentals" replace />} />
            <Route path="/courses/frontend-engineering/react-fundamentals" element={<Navigate to="/learning/frontend-engineering/react-fundamentals" replace />} />
            <Route path="/learning/frontend/react-fundamentals" element={<Navigate to="/learning/frontend-engineering/react-fundamentals" replace />} />
            <Route path="/learning/frontend/module-8" element={<Navigate to="/learning/frontend-engineering/react-fundamentals" replace />} />
            <Route path="/learning/frontend-engineering/advanced-react" element={<FrontendAdvancedReact />} />
            <Route path="/learning/frontend-engineering/module-9" element={<Navigate to="/learning/frontend-engineering/advanced-react" replace />} />
            <Route path="/courses/frontend-engineering/advanced-react" element={<Navigate to="/learning/frontend-engineering/advanced-react" replace />} />
            <Route path="/learning/frontend/advanced-react" element={<Navigate to="/learning/frontend-engineering/advanced-react" replace />} />
            <Route path="/learning/frontend/module-9" element={<Navigate to="/learning/frontend-engineering/advanced-react" replace />} />
            <Route path="/learning/frontend-engineering/frontend-data-engineering" element={<FrontendDataEngineering />} />
            <Route path="/learning/frontend-engineering/module-10" element={<Navigate to="/learning/frontend-engineering/frontend-data-engineering" replace />} />
            <Route path="/courses/frontend-engineering/frontend-data-engineering" element={<Navigate to="/learning/frontend-engineering/frontend-data-engineering" replace />} />
            <Route path="/learning/frontend/frontend-data-engineering" element={<Navigate to="/learning/frontend-engineering/frontend-data-engineering" replace />} />
            <Route path="/learning/frontend/module-10" element={<Navigate to="/learning/frontend-engineering/frontend-data-engineering" replace />} />
            <Route path="/learning/frontend-engineering/nextjs-architecture" element={<FrontendNextjsArchitecture />} />
            <Route path="/learning/frontend-engineering/module-11" element={<Navigate to="/learning/frontend-engineering/nextjs-architecture" replace />} />
            <Route path="/courses/frontend-engineering/nextjs-architecture" element={<Navigate to="/learning/frontend-engineering/nextjs-architecture" replace />} />
            <Route path="/learning/frontend/nextjs-architecture" element={<Navigate to="/learning/frontend-engineering/nextjs-architecture" replace />} />
            <Route path="/learning/frontend/module-11" element={<Navigate to="/learning/frontend-engineering/nextjs-architecture" replace />} />
            <Route path="/learning/frontend-engineering/frontend-testing-quality" element={<FrontendTestingQuality />} />
            <Route path="/learning/frontend-engineering/module-12" element={<Navigate to="/learning/frontend-engineering/frontend-testing-quality" replace />} />
            <Route path="/courses/frontend-engineering/frontend-testing-quality" element={<Navigate to="/learning/frontend-engineering/frontend-testing-quality" replace />} />
            <Route path="/learning/frontend/frontend-testing-quality" element={<Navigate to="/learning/frontend-engineering/frontend-testing-quality" replace />} />
            <Route path="/learning/frontend/module-12" element={<Navigate to="/learning/frontend-engineering/frontend-testing-quality" replace />} />
            <Route path="/learning/frontend-engineering/frontend-performance-security-seo" element={<FrontendPerfSecuritySeo />} />
            <Route path="/learning/frontend-engineering/module-13" element={<Navigate to="/learning/frontend-engineering/frontend-performance-security-seo" replace />} />
            <Route path="/courses/frontend-engineering/frontend-performance-security-seo" element={<Navigate to="/learning/frontend-engineering/frontend-performance-security-seo" replace />} />
            <Route path="/learning/frontend/frontend-performance-security-seo" element={<Navigate to="/learning/frontend-engineering/frontend-performance-security-seo" replace />} />
            <Route path="/learning/frontend/module-13" element={<Navigate to="/learning/frontend-engineering/frontend-performance-security-seo" replace />} />
            <Route path="/learning/frontend-engineering/frontend-production-capstone" element={<FrontendProductionCapstone />} />
            <Route path="/learning/frontend-engineering/module-14" element={<Navigate to="/learning/frontend-engineering/frontend-production-capstone" replace />} />
            <Route path="/courses/frontend-engineering/frontend-production-capstone" element={<Navigate to="/learning/frontend-engineering/frontend-production-capstone" replace />} />
            <Route path="/learning/frontend/frontend-production-capstone" element={<Navigate to="/learning/frontend-engineering/frontend-production-capstone" replace />} />
            <Route path="/learning/frontend/module-14" element={<Navigate to="/learning/frontend-engineering/frontend-production-capstone" replace />} />

            {/* DATA ANALYTICS & BUSINESS INTELLIGENCE */}
            <Route path="/learning/data-analytics" element={<DataAnalyticsIntro />} />

            {/* DATA SCIENCE & STATISTICAL COMPUTING */}
            <Route path="/learning/data-science" element={<DataScienceIntro />} />
            <Route path="/learning/data-science/statistical-thinking-data-analysis" element={<Navigate to="/learning/data-science" replace />} />
            <Route path="/learning/data-science/module-1" element={<Navigate to="/learning/data-science" replace />} />
            <Route path="/learning/data-science/ds01" element={<Navigate to="/learning/data-science" replace />} />
            <Route path="/courses/data-science" element={<Navigate to="/learning/data-science" replace />} />
            <Route path="/learning/data-science/data-quality-statistical-preprocessing" element={<DataScienceDataQuality />} />
            <Route path="/learning/data-science/module-2" element={<Navigate to="/learning/data-science/data-quality-statistical-preprocessing" replace />} />
            <Route path="/learning/data-science/ds02" element={<Navigate to="/learning/data-science/data-quality-statistical-preprocessing" replace />} />
            <Route path="/courses/data-science/data-quality-statistical-preprocessing" element={<Navigate to="/learning/data-science/data-quality-statistical-preprocessing" replace />} />
            <Route path="/learning/data-science/exploratory-data-analysis-descriptive-statistics" element={<DataScienceEda />} />
            <Route path="/learning/data-science/module-3" element={<Navigate to="/learning/data-science/exploratory-data-analysis-descriptive-statistics" replace />} />
            <Route path="/learning/data-science/ds03" element={<Navigate to="/learning/data-science/exploratory-data-analysis-descriptive-statistics" replace />} />
            <Route path="/courses/data-science/exploratory-data-analysis-descriptive-statistics" element={<Navigate to="/learning/data-science/exploratory-data-analysis-descriptive-statistics" replace />} />
            <Route path="/learning/data-science/statistical-visualization-analytical-interpretation" element={<DataScienceVisualization />} />
            <Route path="/learning/data-science/module-4" element={<Navigate to="/learning/data-science/statistical-visualization-analytical-interpretation" replace />} />
            <Route path="/learning/data-science/ds04" element={<Navigate to="/learning/data-science/statistical-visualization-analytical-interpretation" replace />} />
            <Route path="/courses/data-science/statistical-visualization-analytical-interpretation" element={<Navigate to="/learning/data-science/statistical-visualization-analytical-interpretation" replace />} />
            <Route path="/learning/data-science/probability-theory-random-variables" element={<DataScienceProbability />} />
            <Route path="/learning/data-science/module-5" element={<Navigate to="/learning/data-science/probability-theory-random-variables" replace />} />
            <Route path="/learning/data-science/ds05" element={<Navigate to="/learning/data-science/probability-theory-random-variables" replace />} />
            <Route path="/courses/data-science/probability-theory-random-variables" element={<Navigate to="/learning/data-science/probability-theory-random-variables" replace />} />
            <Route path="/learning/data-science/probability-distributions-statistical-simulation" element={<DataScienceDistributions />} />
            <Route path="/learning/data-science/module-6" element={<Navigate to="/learning/data-science/probability-distributions-statistical-simulation" replace />} />
            <Route path="/learning/data-science/ds06" element={<Navigate to="/learning/data-science/probability-distributions-statistical-simulation" replace />} />
            <Route path="/courses/data-science/probability-distributions-statistical-simulation" element={<Navigate to="/learning/data-science/probability-distributions-statistical-simulation" replace />} />
            <Route path="/learning/data-science/sampling-theory-estimation-confidence-intervals" element={<DataScienceSampling />} />
            <Route path="/learning/data-science/module-7" element={<Navigate to="/learning/data-science/sampling-theory-estimation-confidence-intervals" replace />} />
            <Route path="/learning/data-science/ds07" element={<Navigate to="/learning/data-science/sampling-theory-estimation-confidence-intervals" replace />} />
            <Route path="/courses/data-science/sampling-theory-estimation-confidence-intervals" element={<Navigate to="/learning/data-science/sampling-theory-estimation-confidence-intervals" replace />} />
            <Route path="/learning/data-science/hypothesis-testing-statistical-decision-making" element={<DataScienceHypothesis />} />
            <Route path="/learning/data-science/module-8" element={<Navigate to="/learning/data-science/hypothesis-testing-statistical-decision-making" replace />} />
            <Route path="/learning/data-science/ds08" element={<Navigate to="/learning/data-science/hypothesis-testing-statistical-decision-making" replace />} />
            <Route path="/courses/data-science/hypothesis-testing-statistical-decision-making" element={<Navigate to="/learning/data-science/hypothesis-testing-statistical-decision-making" replace />} />
            <Route path="/learning/data-science/experimental-design-ab-testing" element={<DataScienceExperimentalDesign />} />
            <Route path="/learning/data-science/module-9" element={<Navigate to="/learning/data-science/experimental-design-ab-testing" replace />} />
            <Route path="/learning/data-science/ds09" element={<Navigate to="/learning/data-science/experimental-design-ab-testing" replace />} />
            <Route path="/courses/data-science/experimental-design-ab-testing" element={<Navigate to="/learning/data-science/experimental-design-ab-testing" replace />} />
            <Route path="/learning/data-science/causal-inference-observational-studies" element={<DataScienceCausalInference />} />
            <Route path="/learning/data-science/module-10" element={<Navigate to="/learning/data-science/causal-inference-observational-studies" replace />} />
            <Route path="/learning/data-science/ds10" element={<Navigate to="/learning/data-science/causal-inference-observational-studies" replace />} />
            <Route path="/courses/data-science/causal-inference-observational-studies" element={<Navigate to="/learning/data-science/causal-inference-observational-studies" replace />} />
            <Route path="/learning/data-science/regression-analysis-generalized-linear-models" element={<DataScienceRegression />} />
            <Route path="/learning/data-science/module-11" element={<Navigate to="/learning/data-science/regression-analysis-generalized-linear-models" replace />} />
            <Route path="/learning/data-science/ds11" element={<Navigate to="/learning/data-science/regression-analysis-generalized-linear-models" replace />} />
            <Route path="/courses/data-science/regression-analysis-generalized-linear-models" element={<Navigate to="/learning/data-science/regression-analysis-generalized-linear-models" replace />} />
            <Route path="/learning/data-science/nonparametric-robust-statistical-methods" element={<DataScienceNonparametric />} />
            <Route path="/learning/data-science/module-12" element={<Navigate to="/learning/data-science/nonparametric-robust-statistical-methods" replace />} />
            <Route path="/learning/data-science/ds12" element={<Navigate to="/learning/data-science/nonparametric-robust-statistical-methods" replace />} />
            <Route path="/courses/data-science/nonparametric-robust-statistical-methods" element={<Navigate to="/learning/data-science/nonparametric-robust-statistical-methods" replace />} />
            <Route path="/learning/data-science/multivariate-categorical-data-analysis" element={<DataScienceMultivariate />} />
            <Route path="/learning/data-science/module-13" element={<Navigate to="/learning/data-science/multivariate-categorical-data-analysis" replace />} />
            <Route path="/learning/data-science/ds13" element={<Navigate to="/learning/data-science/multivariate-categorical-data-analysis" replace />} />
            <Route path="/courses/data-science/multivariate-categorical-data-analysis" element={<Navigate to="/learning/data-science/multivariate-categorical-data-analysis" replace />} />
            <Route path="/learning/data-science/time-series-analysis-statistical-forecasting" element={<DataScienceTimeSeries />} />
            <Route path="/learning/data-science/module-14" element={<Navigate to="/learning/data-science/time-series-analysis-statistical-forecasting" replace />} />
            <Route path="/learning/data-science/ds14" element={<Navigate to="/learning/data-science/time-series-analysis-statistical-forecasting" replace />} />
            <Route path="/courses/data-science/time-series-analysis-statistical-forecasting" element={<Navigate to="/learning/data-science/time-series-analysis-statistical-forecasting" replace />} />
            <Route path="/learning/data-science/bayesian-statistics-computational-inference" element={<DataScienceBayesian />} />
            <Route path="/learning/data-science/module-15" element={<Navigate to="/learning/data-science/bayesian-statistics-computational-inference" replace />} />
            <Route path="/learning/data-science/ds15" element={<Navigate to="/learning/data-science/bayesian-statistics-computational-inference" replace />} />
            <Route path="/courses/data-science/bayesian-statistics-computational-inference" element={<Navigate to="/learning/data-science/bayesian-statistics-computational-inference" replace />} />
            <Route path="/learning/data-science/monte-carlo-simulation-reproducible-research" element={<DataScienceMonteCarlo />} />
            <Route path="/learning/data-science/module-16" element={<Navigate to="/learning/data-science/monte-carlo-simulation-reproducible-research" replace />} />
            <Route path="/learning/data-science/ds16" element={<Navigate to="/learning/data-science/monte-carlo-simulation-reproducible-research" replace />} />
            <Route path="/courses/data-science/monte-carlo-simulation-reproducible-research" element={<Navigate to="/learning/data-science/monte-carlo-simulation-reproducible-research" replace />} />
            <Route path="/learning/data-analytics/intro-data-analytics-bi" element={<Navigate to="/learning/data-analytics" replace />} />
            <Route path="/learning/data-analytics/module-1" element={<Navigate to="/learning/data-analytics" replace />} />
            <Route path="/learning/data-analytics/da-m1" element={<Navigate to="/learning/data-analytics" replace />} />
            <Route path="/courses/data-analytics" element={<Navigate to="/learning/data-analytics" replace />} />
            <Route path="/learning/data-analytics/business-problem-solving-kpi-frameworks" element={<DataAnalyticsMetricsKpis />} />
            <Route path="/learning/data-analytics/module-2" element={<Navigate to="/learning/data-analytics/business-problem-solving-kpi-frameworks" replace />} />
            <Route path="/learning/data-analytics/da-m2" element={<Navigate to="/learning/data-analytics/business-problem-solving-kpi-frameworks" replace />} />
            <Route path="/courses/data-analytics/business-problem-solving-kpi-frameworks" element={<Navigate to="/learning/data-analytics/business-problem-solving-kpi-frameworks" replace />} />
            <Route path="/learning/data-analytics/data-fundamentals-sources-collection" element={<DataAnalyticsDataSources />} />
            <Route path="/learning/data-analytics/module-3" element={<Navigate to="/learning/data-analytics/data-fundamentals-sources-collection" replace />} />
            <Route path="/learning/data-analytics/da-m3" element={<Navigate to="/learning/data-analytics/data-fundamentals-sources-collection" replace />} />
            <Route path="/courses/data-analytics/data-fundamentals-sources-collection" element={<Navigate to="/learning/data-analytics/data-fundamentals-sources-collection" replace />} />
            <Route path="/learning/data-analytics/data-quality-governance-privacy-ethics" element={<DataAnalyticsGovernanceEthics />} />
            <Route path="/learning/data-analytics/module-4" element={<Navigate to="/learning/data-analytics/data-quality-governance-privacy-ethics" replace />} />
            <Route path="/learning/data-analytics/da-m4" element={<Navigate to="/learning/data-analytics/data-quality-governance-privacy-ethics" replace />} />
            <Route path="/courses/data-analytics/data-quality-governance-privacy-ethics" element={<Navigate to="/learning/data-analytics/data-quality-governance-privacy-ethics" replace />} />
            <Route path="/learning/data-analytics/excel-for-data-analysis" element={<DataAnalyticsExcel />} />
            <Route path="/learning/data-analytics/module-5" element={<Navigate to="/learning/data-analytics/excel-for-data-analysis" replace />} />
            <Route path="/learning/data-analytics/da-m5" element={<Navigate to="/learning/data-analytics/excel-for-data-analysis" replace />} />
            <Route path="/courses/data-analytics/excel-for-data-analysis" element={<Navigate to="/learning/data-analytics/excel-for-data-analysis" replace />} />
            <Route path="/learning/data-analytics/advanced-excel-pivot-tables-dashboards" element={<DataAnalyticsAdvancedExcel />} />
            <Route path="/learning/data-analytics/module-6" element={<Navigate to="/learning/data-analytics/advanced-excel-pivot-tables-dashboards" replace />} />
            <Route path="/learning/data-analytics/da-m6" element={<Navigate to="/learning/data-analytics/advanced-excel-pivot-tables-dashboards" replace />} />
            <Route path="/courses/data-analytics/advanced-excel-pivot-tables-dashboards" element={<Navigate to="/learning/data-analytics/advanced-excel-pivot-tables-dashboards" replace />} />
            <Route path="/learning/data-analytics/statistics-probability-for-data-analysts" element={<DataAnalyticsStatistics />} />
            <Route path="/learning/data-analytics/module-7" element={<Navigate to="/learning/data-analytics/statistics-probability-for-data-analysts" replace />} />
            <Route path="/learning/data-analytics/da-m7" element={<Navigate to="/learning/data-analytics/statistics-probability-for-data-analysts" replace />} />
            <Route path="/courses/data-analytics/statistics-probability-for-data-analysts" element={<Navigate to="/learning/data-analytics/statistics-probability-for-data-analysts" replace />} />
            <Route path="/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation" element={<DataAnalyticsInference />} />
            <Route path="/learning/data-analytics/module-8" element={<Navigate to="/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation" replace />} />
            <Route path="/learning/data-analytics/da-m8" element={<Navigate to="/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation" replace />} />
            <Route path="/courses/data-analytics/statistical-inference-hypothesis-testing-experimentation" element={<Navigate to="/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation" replace />} />
            <Route path="/learning/data-analytics/sql-fundamentals-for-data-analysts" element={<DataAnalyticsSqlFundamentals />} />
            <Route path="/learning/data-analytics/module-9" element={<Navigate to="/learning/data-analytics/sql-fundamentals-for-data-analysts" replace />} />
            <Route path="/learning/data-analytics/da-m9" element={<Navigate to="/learning/data-analytics/sql-fundamentals-for-data-analysts" replace />} />
            <Route path="/courses/data-analytics/sql-fundamentals-for-data-analysts" element={<Navigate to="/learning/data-analytics/sql-fundamentals-for-data-analysts" replace />} />
            <Route path="/learning/data-analytics/sql-joins-subqueries-business-data-analysis" element={<DataAnalyticsSqlJoins />} />
            <Route path="/learning/data-analytics/module-10" element={<Navigate to="/learning/data-analytics/sql-joins-subqueries-business-data-analysis" replace />} />
            <Route path="/learning/data-analytics/da-m10" element={<Navigate to="/learning/data-analytics/sql-joins-subqueries-business-data-analysis" replace />} />
            <Route path="/courses/data-analytics/sql-joins-subqueries-business-data-analysis" element={<Navigate to="/learning/data-analytics/sql-joins-subqueries-business-data-analysis" replace />} />
            <Route path="/learning/data-analytics/advanced-sql-analytical-querying" element={<DataAnalyticsAdvancedSql />} />
            <Route path="/learning/data-analytics/module-11" element={<Navigate to="/learning/data-analytics/advanced-sql-analytical-querying" replace />} />
            <Route path="/learning/data-analytics/da-m11" element={<Navigate to="/learning/data-analytics/advanced-sql-analytical-querying" replace />} />
            <Route path="/courses/data-analytics/advanced-sql-analytical-querying" element={<Navigate to="/learning/data-analytics/advanced-sql-analytical-querying" replace />} />
            <Route path="/learning/data-analytics/python-programming-essentials-for-analysts" element={<DataAnalyticsPythonEssentials />} />
            <Route path="/learning/data-analytics/module-12" element={<Navigate to="/learning/data-analytics/python-programming-essentials-for-analysts" replace />} />
            <Route path="/learning/data-analytics/da-m12" element={<Navigate to="/learning/data-analytics/python-programming-essentials-for-analysts" replace />} />
            <Route path="/courses/data-analytics/python-programming-essentials-for-analysts" element={<Navigate to="/learning/data-analytics/python-programming-essentials-for-analysts" replace />} />
            <Route path="/learning/data-analytics/numpy-pandas-data-manipulation" element={<DataAnalyticsNumpyPandas />} />
            <Route path="/learning/data-analytics/module-13" element={<Navigate to="/learning/data-analytics/numpy-pandas-data-manipulation" replace />} />
            <Route path="/learning/data-analytics/da-m13" element={<Navigate to="/learning/data-analytics/numpy-pandas-data-manipulation" replace />} />
            <Route path="/courses/data-analytics/numpy-pandas-data-manipulation" element={<Navigate to="/learning/data-analytics/numpy-pandas-data-manipulation" replace />} />
            <Route path="/learning/data-analytics/exploratory-data-analysis-data-visualization-python" element={<DataAnalyticsEdaVisualization />} />
            <Route path="/learning/data-analytics/module-14" element={<Navigate to="/learning/data-analytics/exploratory-data-analysis-data-visualization-python" replace />} />
            <Route path="/learning/data-analytics/da-m14" element={<Navigate to="/learning/data-analytics/exploratory-data-analysis-data-visualization-python" replace />} />
            <Route path="/courses/data-analytics/exploratory-data-analysis-data-visualization-python" element={<Navigate to="/learning/data-analytics/exploratory-data-analysis-data-visualization-python" replace />} />
            <Route path="/learning/data-analytics/business-analytics-techniques-forecasting" element={<DataAnalyticsForecasting />} />
            <Route path="/learning/data-analytics/module-15" element={<Navigate to="/learning/data-analytics/business-analytics-techniques-forecasting" replace />} />
            <Route path="/learning/data-analytics/da-m15" element={<Navigate to="/learning/data-analytics/business-analytics-techniques-forecasting" replace />} />
            <Route path="/courses/data-analytics/business-analytics-techniques-forecasting" element={<Navigate to="/learning/data-analytics/business-analytics-techniques-forecasting" replace />} />
            <Route path="/learning/data-analytics/business-intelligence-architecture-analytics-systems" element={<DataAnalyticsBiArchitecture />} />
            <Route path="/learning/data-analytics/module-16" element={<Navigate to="/learning/data-analytics/business-intelligence-architecture-analytics-systems" replace />} />
            <Route path="/learning/data-analytics/da-m16" element={<Navigate to="/learning/data-analytics/business-intelligence-architecture-analytics-systems" replace />} />
            <Route path="/courses/data-analytics/business-intelligence-architecture-analytics-systems" element={<Navigate to="/learning/data-analytics/business-intelligence-architecture-analytics-systems" replace />} />
            <Route path="/learning/data-analytics/dimensional-modeling-analytical-data-design" element={<DataAnalyticsDimensionalModeling />} />
            <Route path="/learning/data-analytics/module-17" element={<Navigate to="/learning/data-analytics/dimensional-modeling-analytical-data-design" replace />} />
            <Route path="/learning/data-analytics/da-m17" element={<Navigate to="/learning/data-analytics/dimensional-modeling-analytical-data-design" replace />} />
            <Route path="/courses/data-analytics/dimensional-modeling-analytical-data-design" element={<Navigate to="/learning/data-analytics/dimensional-modeling-analytical-data-design" replace />} />
            <Route path="/learning/data-analytics/data-preparation-transformation-power-query" element={<DataAnalyticsPowerQuery />} />
            <Route path="/learning/data-analytics/module-18" element={<Navigate to="/learning/data-analytics/data-preparation-transformation-power-query" replace />} />
            <Route path="/learning/data-analytics/da-m18" element={<Navigate to="/learning/data-analytics/data-preparation-transformation-power-query" replace />} />
            <Route path="/courses/data-analytics/data-preparation-transformation-power-query" element={<Navigate to="/learning/data-analytics/data-preparation-transformation-power-query" replace />} />
            <Route path="/learning/data-analytics/power-bi-fundamentals-data-connectivity" element={<DataAnalyticsPowerBiFundamentals />} />
            <Route path="/learning/data-analytics/module-19" element={<Navigate to="/learning/data-analytics/power-bi-fundamentals-data-connectivity" replace />} />
            <Route path="/learning/data-analytics/da-m19" element={<Navigate to="/learning/data-analytics/power-bi-fundamentals-data-connectivity" replace />} />
            <Route path="/courses/data-analytics/power-bi-fundamentals-data-connectivity" element={<Navigate to="/learning/data-analytics/power-bi-fundamentals-data-connectivity" replace />} />
            <Route path="/learning/data-analytics/power-bi-data-modeling-relationships" element={<DataAnalyticsPowerBiModeling />} />
            <Route path="/learning/data-analytics/module-20" element={<Navigate to="/learning/data-analytics/power-bi-data-modeling-relationships" replace />} />
            <Route path="/learning/data-analytics/da-m20" element={<Navigate to="/learning/data-analytics/power-bi-data-modeling-relationships" replace />} />
            <Route path="/courses/data-analytics/power-bi-data-modeling-relationships" element={<Navigate to="/learning/data-analytics/power-bi-data-modeling-relationships" replace />} />
            <Route path="/learning/data-analytics/dax-fundamentals-business-calculations" element={<DataAnalyticsDaxFundamentals />} />
            <Route path="/learning/data-analytics/module-21" element={<Navigate to="/learning/data-analytics/dax-fundamentals-business-calculations" replace />} />
            <Route path="/learning/data-analytics/da-m21" element={<Navigate to="/learning/data-analytics/dax-fundamentals-business-calculations" replace />} />
            <Route path="/courses/data-analytics/dax-fundamentals-business-calculations" element={<Navigate to="/learning/data-analytics/dax-fundamentals-business-calculations" replace />} />
            <Route path="/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations" element={<DataAnalyticsAdvancedDax />} />
            <Route path="/learning/data-analytics/module-22" element={<Navigate to="/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations" replace />} />
            <Route path="/learning/data-analytics/da-m22" element={<Navigate to="/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations" replace />} />
            <Route path="/courses/data-analytics/advanced-dax-time-intelligence-analytical-calculations" element={<Navigate to="/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations" replace />} />
            <Route path="/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design" element={<DataAnalyticsPowerBiVisualization />} />
            <Route path="/learning/data-analytics/module-23" element={<Navigate to="/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design" replace />} />
            <Route path="/learning/data-analytics/da-m23" element={<Navigate to="/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design" replace />} />
            <Route path="/courses/data-analytics/power-bi-data-visualization-reports-dashboard-design" element={<Navigate to="/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design" replace />} />
            <Route path="/learning/data-analytics/power-bi-service-deployment-security-administration" element={<DataAnalyticsPowerBiService />} />
            <Route path="/learning/data-analytics/module-24" element={<Navigate to="/learning/data-analytics/power-bi-service-deployment-security-administration" replace />} />
            <Route path="/learning/data-analytics/da-m24" element={<Navigate to="/learning/data-analytics/power-bi-service-deployment-security-administration" replace />} />
            <Route path="/courses/data-analytics/power-bi-service-deployment-security-administration" element={<Navigate to="/learning/data-analytics/power-bi-service-deployment-security-administration" replace />} />
            <Route path="/learning/data-analytics/tableau-modern-bi-ecosystem" element={<DataAnalyticsTableauBi />} />
            <Route path="/learning/data-analytics/module-25" element={<Navigate to="/learning/data-analytics/tableau-modern-bi-ecosystem" replace />} />
            <Route path="/learning/data-analytics/da-m25" element={<Navigate to="/learning/data-analytics/tableau-modern-bi-ecosystem" replace />} />
            <Route path="/courses/data-analytics/tableau-modern-bi-ecosystem" element={<Navigate to="/learning/data-analytics/tableau-modern-bi-ecosystem" replace />} />
            <Route path="/learning/data-analytics/industry-specific-business-functional-analytics" element={<DataAnalyticsIndustryAnalytics />} />
            <Route path="/learning/data-analytics/module-26" element={<Navigate to="/learning/data-analytics/industry-specific-business-functional-analytics" replace />} />
            <Route path="/learning/data-analytics/da-m26" element={<Navigate to="/learning/data-analytics/industry-specific-business-functional-analytics" replace />} />
            <Route path="/courses/data-analytics/industry-specific-business-functional-analytics" element={<Navigate to="/learning/data-analytics/industry-specific-business-functional-analytics" replace />} />
            <Route path="/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics" element={<DataAnalyticsDecisionIntelligence />} />
            <Route path="/learning/data-analytics/module-27" element={<Navigate to="/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics" replace />} />
            <Route path="/learning/data-analytics/da-m27" element={<Navigate to="/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics" replace />} />
            <Route path="/courses/data-analytics/data-storytelling-decision-intelligence-ai-analytics" element={<Navigate to="/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics" replace />} />
            <Route path="/learning/data-analytics/capstone-projects-portfolio-professional-readiness" element={<DataAnalyticsCapstonePortfolio />} />
            <Route path="/learning/data-analytics/module-28" element={<Navigate to="/learning/data-analytics/capstone-projects-portfolio-professional-readiness" replace />} />
            <Route path="/learning/data-analytics/da-m28" element={<Navigate to="/learning/data-analytics/capstone-projects-portfolio-professional-readiness" replace />} />
            <Route path="/courses/data-analytics/capstone-projects-portfolio-professional-readiness" element={<Navigate to="/learning/data-analytics/capstone-projects-portfolio-professional-readiness" replace />} />

            {/* COURSE ALIASES FOR SEAMLESS DIRECT URL NAVIGATION */}
            <Route path="/courses/operating-systems" element={<Navigate to="/learning/os" replace />} />
            <Route path="/courses/os" element={<Navigate to="/learning/os" replace />} />
            <Route path="/courses/computer-networks" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/courses/networks" element={<Navigate to="/learning/networks" replace />} />
            <Route path="/courses/cybersecurity" element={<Navigate to="/learning/cybersecurity" replace />} />
            <Route path="/courses/system-design" element={<Navigate to="/learning/system-design" replace />} />
            <Route path="/courses/cloud" element={<Navigate to="/learning/cloud" replace />} />
            <Route path="/courses/devops" element={<Navigate to="/learning/devops/linux" replace />} />
            {/* INTERVIEW PAGE (Allows guests to complete Q1 & view feedback preview before signing in) */}
            <Route
              path="/interview"
              element={<InterviewRoom />}
            />
            <Route
              path="/interview/results"
              element={
                <ProtectedRoute>
                  <InterviewRoom />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview/results/:id"
              element={
                <ProtectedRoute>
                  <InterviewRoom />
                </ProtectedRoute>
              }
            />

            {/* SEO / AEO / GEO PUBLIC PAGES */}
            <Route path="/ai-interview" element={<AIInterviewLanding />} />
            <Route path="/interviews" element={<InterviewsDirectory />} />
            <Route
              path="/ai-interview/database/sql-dmbs"
              element={<Navigate to="/ai-interview/database/sql-dbms" replace />}
            />
            {[...INTERVIEW_CATEGORY_ROUTES, ...INTERVIEW_CURATED_MODULE_ROUTES].map((entry) => (
              <Route
                key={entry.path}
                path={entry.path}
                element={resolveInterviewSeoElement(entry)}
              />
            ))}
            <Route path="/about" element={<About />} />
            <Route path="/guides" element={<GuidesHub />} />
            <Route path="/guides/:slug" element={<GuideArticle />} />
            <Route path="/concepts" element={<ConceptsHub />} />
            <Route path="/concepts/:category" element={<ConceptCategoryHub />} />
            <Route path="/concepts/:category/:slug" element={<ConceptDetail />} />

            {/* NOT FOUND ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ContentExperienceShell />
          </React.Suspense>
          <FeedbackFloatingButton />
          <FeedbackModal />
              </FeedbackProvider>
        </NavigationProvider>
  </AuthProvider>
</SmartBrowserRouter>
</AppErrorBoundary>
  );
}

export default App;
