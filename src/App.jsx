import ModuleLoadingSkeleton from "./Componets/ModuleLoadingSkeleton";
import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

const Landingpage = React.lazy(() => import("./Pages/Landingpage"));
const Dashboard = React.lazy(() => import("./Pages/Dashboard"));
const Login = React.lazy(() => import("./Pages/Login"));
const Register = React.lazy(() => import("./Pages/Register"));
const PrivacyPolicy = React.lazy(() => import("./Pages/PrivacyPolicy"));
const TermsOfService = React.lazy(() => import("./Pages/TermsOfService"));
import { AuthProvider } from "./context/AuthContext";
const Learning = React.lazy(() => import("./Pages/Learning"));
const AIInterviewLanding = React.lazy(() => import("./Pages/AIInterviewLanding"));
const About = React.lazy(() => import("./Pages/About"));
const GuidesHub = React.lazy(() => import("./Pages/GuidesHub"));
const GuideArticle = React.lazy(() => import("./Pages/GuideArticle"));
const ConceptsHub = React.lazy(() => import("./Pages/ConceptsHub"));
const ConceptCategoryHub = React.lazy(() => import("./Pages/ConceptCategoryHub"));
const ConceptDetail = React.lazy(() => import("./Pages/ConceptDetail"));
const InterviewRoom = React.lazy(() => import("./Pages/InterviewRoom"));
const NotFound = React.lazy(() => import("./Pages/NotFound"));
const OSIntro = React.lazy(() => import("./Componets/OSIntro"));
const OSArchitecture = React.lazy(() => import("./Componets/OSArchitecture"));
const OSSystemsProgramming = React.lazy(() => import("./Componets/OSSystemsProgramming"));
const OSSyscalls = React.lazy(() => import("./Componets/OSSyscalls"));
const OSProcessLifecycle = React.lazy(() => import("./Componets/OSProcessLifecycle"));
const OSScheduling = React.lazy(() => import("./Componets/OSScheduling"));
const OSThreads = React.lazy(() => import("./Componets/OSThreads"));
const OSConcurrency = React.lazy(() => import("./Componets/OSConcurrency"));
const OSMemory = React.lazy(() => import("./Componets/OSMemory"));
const OSVirtualMemory = React.lazy(() => import("./Componets/OSVirtualMemory"));
const OSDemandPaging = React.lazy(() => import("./Componets/OSDemandPaging"));
const OSVirtualization = React.lazy(() => import("./Componets/OSVirtualization"));
const OSFilesystems = React.lazy(() => import("./Componets/OSFilesystems"));
const OSStorage = React.lazy(() => import("./Componets/OSStorage"));
const OSIPC = React.lazy(() => import("./Componets/OSIPC"));
const OSCrashConsistency = React.lazy(() => import("./Componets/OSCrashConsistency"));
const OSKernelArchitecture = React.lazy(() => import("./Componets/OSKernelArchitecture"));
const OSPerformanceDiagnostics = React.lazy(() => import("./Componets/OSPerformanceDiagnostics"));
const OSNetworking = React.lazy(() => import("./Componets/OSNetworking"));
const OSSecurity = React.lazy(() => import("./Componets/OSSecurity"));
const OSAdvancedSync = React.lazy(() => import("./Componets/OSAdvancedSync"));
const OSDesignTesting = React.lazy(() => import("./Componets/OSDesignTesting"));
const OSCapstone = React.lazy(() => import("./Componets/OSCapstone"));
const OSFinalCapstone = React.lazy(() => import("./Componets/OSFinalCapstone"));
const NetworkIntro = React.lazy(() => import("./Componets/NetworkIntro"));
const NetworkModels = React.lazy(() => import("./Componets/NetworkModels"));
const NetworkPhysical = React.lazy(() => import("./Componets/NetworkPhysical"));
const NetworkDataLink = React.lazy(() => import("./Componets/NetworkDataLink"));
const NetworkIPv4 = React.lazy(() => import("./Componets/NetworkIPv4"));
const NetworkIPv6 = React.lazy(() => import("./Componets/NetworkIPv6"));
const NetworkRouting = React.lazy(() => import("./Componets/NetworkRouting"));
const NetworkConfig = React.lazy(() => import("./Componets/NetworkConfig"));
const NetworkTCP = React.lazy(() => import("./Componets/NetworkTCP"));
const NetworkUDP = React.lazy(() => import("./Componets/NetworkUDP"));
const NetworkDNS = React.lazy(() => import("./Componets/NetworkDNS"));
const NetworkAppLayer = React.lazy(() => import("./Componets/NetworkAppLayer"));
const NetworkWireless = React.lazy(() => import("./Componets/NetworkWireless"));
const NetworkSwitching = React.lazy(() => import("./Componets/NetworkSwitching"));
const NetworkFirewalls = React.lazy(() => import("./Componets/NetworkFirewalls"));
const NetworkEnterpriseCloud = React.lazy(() => import("./Componets/NetworkEnterpriseCloud"));
const NetworkThreatModeling = React.lazy(() => import("./Componets/NetworkThreatModeling"));
const NetworkPacketAnalysis = React.lazy(() => import("./Componets/NetworkPacketAnalysis"));
const NetworkAttacksDefenses = React.lazy(() => import("./Componets/NetworkAttacksDefenses"));
const NetworkIdsIpsSoc = React.lazy(() => import("./Componets/NetworkIdsIpsSoc"));
const NetworkProgrammingAutomation = React.lazy(() => import("./Componets/NetworkProgrammingAutomation"));
const NetworkAdvancedRouting = React.lazy(() => import("./Componets/NetworkAdvancedRouting"));
const NetworkSecurityArchitecture = React.lazy(() => import("./Componets/NetworkSecurityArchitecture"));
const NetworkFinalCapstone = React.lazy(() => import("./Componets/NetworkFinalCapstone"));

const CybersecurityIntro = React.lazy(() => import("./Componets/CybersecurityIntro"));
const CybersecurityNetworking = React.lazy(() => import("./Componets/CybersecurityNetworking"));
const CybersecuritySystems = React.lazy(() => import("./Componets/CybersecuritySystems"));
const CybersecurityThreatModeling = React.lazy(() => import("./Componets/CybersecurityThreatModeling"));
const CybersecurityMethodology = React.lazy(() => import("./Componets/CybersecurityMethodology"));
const CybersecurityOSINT = React.lazy(() => import("./Componets/CybersecurityOSINT"));
const CybersecurityRecon = React.lazy(() => import("./Componets/CybersecurityRecon"));
const CybersecurityVulnerabilityAssessment = React.lazy(() => import("./Componets/CybersecurityVulnerabilityAssessment"));
const CybersecurityNetworkSecurity = React.lazy(() => import("./Componets/CybersecurityNetworkSecurity"));
const CybersecurityOSSecurity = React.lazy(() => import("./Componets/CybersecurityOSSecurity"));
const CybersecurityIAM = React.lazy(() => import("./Componets/CybersecurityIAM"));
const CybersecurityCryptography = React.lazy(() => import("./Componets/CybersecurityCryptography"));
const CybersecurityWebSecurity = React.lazy(() => import("./Componets/CybersecurityWebSecurity"));
const CybersecurityOWASPTop10 = React.lazy(() => import("./Componets/CybersecurityOWASPTop10"));
const CybersecurityAuthAPISecurity = React.lazy(() => import("./Componets/CybersecurityAuthAPISecurity"));
const CybersecuritySecureCodeReview = React.lazy(() => import("./Componets/CybersecuritySecureCodeReview"));
const CybersecurityWirelessSecurity = React.lazy(() => import("./Componets/CybersecurityWirelessSecurity"));
const CybersecurityCloudSecurity = React.lazy(() => import("./Componets/CybersecurityCloudSecurity"));
const CybersecurityMalwareAnalysis = React.lazy(() => import("./Componets/CybersecurityMalwareAnalysis"));
const CybersecuritySOCSIEM = React.lazy(() => import("./Componets/CybersecuritySOCSIEM"));
const CybersecurityPentestPlanning = React.lazy(() => import("./Componets/CybersecurityPentestPlanning"));
const CybersecurityRedBluePurple = React.lazy(() => import("./Componets/CybersecurityRedBluePurple"));
const CybersecurityPentestReports = React.lazy(() => import("./Componets/CybersecurityPentestReports"));
const CybersecurityFinalCapstone = React.lazy(() => import("./Componets/CybersecurityFinalCapstone"));

const SystemDesignIntro = React.lazy(() => import("./Componets/SystemDesignIntro"));
const SystemDesignRequirements = React.lazy(() => import("./Componets/SystemDesignRequirements"));
const SystemDesignNetworking = React.lazy(() => import("./Componets/SystemDesignNetworking"));
const SystemDesignArchitecture = React.lazy(() => import("./Componets/SystemDesignArchitecture"));
const SystemDesignDatabases = React.lazy(() => import("./Componets/SystemDesignDatabases"));
const SystemDesignCaching = React.lazy(() => import("./Componets/SystemDesignCaching"));
const SystemDesignReplication = React.lazy(() => import("./Componets/SystemDesignReplication"));
const SystemDesignStorage = React.lazy(() => import("./Componets/SystemDesignStorage"));
const AIFoundations = React.lazy(() => import("./Componets/AIFoundations"));
const AIMathematics = React.lazy(() => import("./Componets/AIMathematics"));
const AIMachineLearning = React.lazy(() => import("./Componets/AIMachineLearning"));
const AIDeepLearning = React.lazy(() => import("./Componets/AIDeepLearning"));
const AINaturalLanguageProcessing = React.lazy(() => import("./Componets/AINaturalLanguageProcessing"));
const AITransformerArchitecture = React.lazy(() => import("./Componets/AITransformerArchitecture"));
const AILargeLanguageModels = React.lazy(() => import("./Componets/AILargeLanguageModels"));
const AILlmFineTuning = React.lazy(() => import("./Componets/AILlmFineTuning"));
const AILlmPromptEngineering = React.lazy(() => import("./Componets/AILlmPromptEngineering"));
const AIVectorDatabases = React.lazy(() => import("./Componets/AIVectorDatabases"));
const AIRagEngineering = React.lazy(() => import("./Componets/AIRagEngineering"));
const AIMultimodal = React.lazy(() => import("./Componets/AIMultimodal"));
const AIAgents = React.lazy(() => import("./Componets/AIAgents"));
const AIMultiAgent = React.lazy(() => import("./Componets/AIMultiAgent"));
const AIGraphRag = React.lazy(() => import("./Componets/AIGraphRag"));
const AIEvaluationSafety = React.lazy(() => import("./Componets/AIEvaluationSafety"));
const AIInferenceServing = React.lazy(() => import("./Componets/AIInferenceServing"));
const AIBackendEngineering = React.lazy(() => import("./Componets/AIBackendEngineering"));
const AIMlopsDeployment = React.lazy(() => import("./Componets/AIMlopsDeployment"));
const AIScalabilityOptimization = React.lazy(() => import("./Componets/AIScalabilityOptimization"));
const AIFineTuningDomain = React.lazy(() => import("./Componets/AIFineTuningDomain"));
const AIScratchLlm = React.lazy(() => import("./Componets/AIScratchLlm"));
const AISystemDesign = React.lazy(() => import("./Componets/AISystemDesign"));
const AIFinalCapstone = React.lazy(() => import("./Componets/AIFinalCapstone"));
const SystemDesignDistributedSystems = React.lazy(() => import("./Componets/SystemDesignDistributedSystems"));
const SystemDesignConsistency = React.lazy(() => import("./Componets/SystemDesignConsistency"));
const SystemDesignConsensus = React.lazy(() => import("./Componets/SystemDesignConsensus"));
const SystemDesignMessaging = React.lazy(() => import("./Componets/SystemDesignMessaging"));
const SystemDesignTransactions = React.lazy(() => import("./Componets/SystemDesignTransactions"));
const SystemDesignTraffic = React.lazy(() => import("./Componets/SystemDesignTraffic"));
const SystemDesignScalability = React.lazy(() => import("./Componets/SystemDesignScalability"));
const SystemDesignMultiRegion = React.lazy(() => import("./Componets/SystemDesignMultiRegion"));
const SystemDesignReliability = React.lazy(() => import("./Componets/SystemDesignReliability"));
const SystemDesignSecurity = React.lazy(() => import("./Componets/SystemDesignSecurity"));
const SystemDesignRealtime = React.lazy(() => import("./Componets/SystemDesignRealtime"));
const SystemDesignSearch = React.lazy(() => import("./Componets/SystemDesignSearch"));
const SystemDesignAIServing = React.lazy(() => import("./Componets/SystemDesignAIServing"));
const SystemDesignCaseStudies = React.lazy(() => import("./Componets/SystemDesignCaseStudies"));
const SystemDesignAdvancedCaseStudies = React.lazy(() => import("./Componets/SystemDesignAdvancedCaseStudies"));
const SystemDesignCapstone = React.lazy(() => import("./Componets/SystemDesignCapstone"));
const CloudComputing = React.lazy(() => import("./Componets/CloudComputing"));
const CloudNetworking = React.lazy(() => import("./Componets/CloudNetworking"));
const CloudCompute = React.lazy(() => import("./Componets/CloudCompute"));
const CloudStorage = React.lazy(() => import("./Componets/CloudStorage"));
const CloudDatabases = React.lazy(() => import("./Componets/CloudDatabases"));
const CloudArchitecture = React.lazy(() => import("./Componets/CloudArchitecture"));
const CloudAWS = React.lazy(() => import("./Componets/CloudAWS"));
const CloudAzure = React.lazy(() => import("./Componets/CloudAzure"));
const CloudGCP = React.lazy(() => import("./Componets/CloudGCP"));
const CloudMultiCloud = React.lazy(() => import("./Componets/CloudMultiCloud"));
const CloudSecurity = React.lazy(() => import("./Componets/CloudSecurity"));
const CloudEconomics = React.lazy(() => import("./Componets/CloudEconomics"));
const CloudAdvanced = React.lazy(() => import("./Componets/CloudAdvanced"));
const DevOpsLinux = React.lazy(() => import("./Componets/DevOpsLinux"));
const DevOpsGit = React.lazy(() => import("./Componets/DevOpsGit"));
const DevOpsDocker = React.lazy(() => import("./Componets/DevOpsDocker"));
const DevOpsK8s = React.lazy(() => import("./Componets/DevOpsK8s"));
const DevOpsIaC = React.lazy(() => import("./Componets/DevOpsIaC"));
const DevOpsCICD = React.lazy(() => import("./Componets/DevOpsCICD"));
const DevOpsDeployment = React.lazy(() => import("./Componets/DevOpsDeployment"));
const DevOpsSRE = React.lazy(() => import("./Componets/DevOpsSRE"));
const DevOpsReliability = React.lazy(() => import("./Componets/DevOpsReliability"));
const DevOpsSecOps = React.lazy(() => import("./Componets/DevOpsSecOps"));
const DevOpsPlatform = React.lazy(() => import("./Componets/DevOpsPlatform"));
const DevOpsCapstone = React.lazy(() => import("./Componets/DevOpsCapstone"));
const BlockchainIntro = React.lazy(() => import("./Componets/BlockchainIntro"));
const BlockchainCryptography = React.lazy(() => import("./Componets/BlockchainCryptography"));
const BlockchainConsensus = React.lazy(() => import("./Componets/BlockchainConsensus"));
const BlockchainBitcoin = React.lazy(() => import("./Componets/BlockchainBitcoin"));
const BlockchainEthereum = React.lazy(() => import("./Componets/BlockchainEthereum"));
const BlockchainEVM = React.lazy(() => import("./Componets/BlockchainEVM"));
const BlockchainSolidity = React.lazy(() => import("./Componets/BlockchainSolidity"));
const BlockchainAdvancedSolidity = React.lazy(() => import("./Componets/BlockchainAdvancedSolidity"));
const BlockchainArchitecture = React.lazy(() => import("./Componets/BlockchainArchitecture"));
const BlockchainTesting = React.lazy(() => import("./Componets/BlockchainTesting"));
const BlockchainWallets = React.lazy(() => import("./Componets/BlockchainWallets"));
const BlockchainTokens = React.lazy(() => import("./Componets/BlockchainTokens"));
const BlockchainWeb3Libraries = React.lazy(() => import("./Componets/BlockchainWeb3Libraries"));
const BlockchainDAppDevelopment = React.lazy(() => import("./Componets/BlockchainDAppDevelopment"));
const BlockchainStorageIPFS = React.lazy(() => import("./Componets/BlockchainStorageIPFS"));
const BlockchainDeFiProtocols = React.lazy(() => import("./Componets/BlockchainDeFiProtocols"));
const BlockchainDEXLending = React.lazy(() => import("./Componets/BlockchainDEXLending"));
const BlockchainSecurityAuditing = React.lazy(() => import("./Componets/BlockchainSecurityAuditing"));
const BlockchainLayer2Scaling = React.lazy(() => import("./Componets/BlockchainLayer2Scaling"));
const BlockchainOraclesChainlink = React.lazy(() => import("./Componets/BlockchainOraclesChainlink"));
const BlockchainDAOsGovernance = React.lazy(() => import("./Componets/BlockchainDAOsGovernance"));
const BlockchainHyperledgerFabric = React.lazy(() => import("./Componets/BlockchainHyperledgerFabric"));
const BlockchainSolanaRust = React.lazy(() => import("./Componets/BlockchainSolanaRust"));
const BlockchainFinalCapstone = React.lazy(() => import("./Componets/BlockchainFinalCapstone"));
const BackendFoundations = React.lazy(() => import("./Componets/BackendFoundations"));
const BackendHttpApiDesign = React.lazy(() => import("./Componets/BackendHttpApiDesign"));
const BackendSpringBoot = React.lazy(() => import("./Componets/BackendSpringBoot"));
const BackendDatabasePersistence = React.lazy(() => import("./Componets/BackendDatabasePersistence"));
const BackendAuthSecurity = React.lazy(() => import("./Componets/BackendAuthSecurity"));
const BackendValidationReliability = React.lazy(() => import("./Componets/BackendValidationReliability"));
const BackendCachingAsync = React.lazy(() => import("./Componets/BackendCachingAsync"));
const BackendTestingQuality = React.lazy(() => import("./Componets/BackendTestingQuality"));
const BackendApiSecurity = React.lazy(() => import("./Componets/BackendApiSecurity"));
const BackendProductionObservability = React.lazy(() => import("./Componets/BackendProductionObservability"));
const BackendCapstone = React.lazy(() => import("./Componets/BackendCapstone"));
const FrontendWebArchitecture = React.lazy(() => import("./Componets/FrontendWebArchitecture"));
const FrontendSemanticHtml = React.lazy(() => import("./Componets/FrontendSemanticHtml"));
const FrontendCssEngineering = React.lazy(() => import("./Componets/FrontendCssEngineering"));
const FrontendResponsiveUi = React.lazy(() => import("./Componets/FrontendResponsiveUi"));
const FrontendModernJs = React.lazy(() => import("./Componets/FrontendModernJs"));
const FrontendBrowserAsync = React.lazy(() => import("./Componets/FrontendBrowserAsync"));
const FrontendTypeScript = React.lazy(() => import("./Componets/FrontendTypeScript"));
const FrontendReactFundamentals = React.lazy(() => import("./Componets/FrontendReactFundamentals"));
const FrontendAdvancedReact = React.lazy(() => import("./Componets/FrontendAdvancedReact"));
const FrontendDataEngineering = React.lazy(() => import("./Componets/FrontendDataEngineering"));
const FrontendNextjsArchitecture = React.lazy(() => import("./Componets/FrontendNextjsArchitecture"));
const FrontendTestingQuality = React.lazy(() => import("./Componets/FrontendTestingQuality"));
const FrontendPerfSecuritySeo = React.lazy(() => import("./Componets/FrontendPerfSecuritySeo"));
const FrontendProductionCapstone = React.lazy(() => import("./Componets/FrontendProductionCapstone"));
const DataAnalyticsIntro = React.lazy(() => import("./Componets/DataAnalyticsIntro"));
const DataScienceIntro = React.lazy(() => import("./Componets/DataScienceIntro"));
const DataScienceDataQuality = React.lazy(() => import("./Componets/DataScienceDataQuality"));
const DataScienceEda = React.lazy(() => import("./Componets/DataScienceEda"));
const DataScienceVisualization = React.lazy(() => import("./Componets/DataScienceVisualization"));
const DataScienceProbability = React.lazy(() => import("./Componets/DataScienceProbability"));
const DataScienceDistributions = React.lazy(() => import("./Componets/DataScienceDistributions"));
const DataScienceSampling = React.lazy(() => import("./Componets/DataScienceSampling"));
const DataScienceHypothesis = React.lazy(() => import("./Componets/DataScienceHypothesis"));
const DataScienceExperimentalDesign = React.lazy(() => import("./Componets/DataScienceExperimentalDesign"));
const DataScienceCausalInference = React.lazy(() => import("./Componets/DataScienceCausalInference"));
const DataScienceRegression = React.lazy(() => import("./Componets/DataScienceRegression"));
const DataScienceNonparametric = React.lazy(() => import("./Componets/DataScienceNonparametric"));
const DataScienceMultivariate = React.lazy(() => import("./Componets/DataScienceMultivariate"));
const DataScienceTimeSeries = React.lazy(() => import("./Componets/DataScienceTimeSeries"));
const DataScienceBayesian = React.lazy(() => import("./Componets/DataScienceBayesian"));
const DataScienceMonteCarlo = React.lazy(() => import("./Componets/DataScienceMonteCarlo"));
const DataAnalyticsMetricsKpis = React.lazy(() => import("./Componets/DataAnalyticsMetricsKpis"));
const DataAnalyticsDataSources = React.lazy(() => import("./Componets/DataAnalyticsDataSources"));
const DataAnalyticsGovernanceEthics = React.lazy(() => import("./Componets/DataAnalyticsGovernanceEthics"));
const DataAnalyticsExcel = React.lazy(() => import("./Componets/DataAnalyticsExcel"));
const DataAnalyticsAdvancedExcel = React.lazy(() => import("./Componets/DataAnalyticsAdvancedExcel"));
const DataAnalyticsStatistics = React.lazy(() => import("./Componets/DataAnalyticsStatistics"));
const DataAnalyticsInference = React.lazy(() => import("./Componets/DataAnalyticsInference"));
const DataAnalyticsSqlFundamentals = React.lazy(() => import("./Componets/DataAnalyticsSqlFundamentals"));
const DataAnalyticsSqlJoins = React.lazy(() => import("./Componets/DataAnalyticsSqlJoins"));
const DataAnalyticsAdvancedSql = React.lazy(() => import("./Componets/DataAnalyticsAdvancedSql"));
const DataAnalyticsPythonEssentials = React.lazy(() => import("./Componets/DataAnalyticsPythonEssentials"));
const DataAnalyticsNumpyPandas = React.lazy(() => import("./Componets/DataAnalyticsNumpyPandas"));
const DataAnalyticsEdaVisualization = React.lazy(() => import("./Componets/DataAnalyticsEdaVisualization"));
const DataAnalyticsForecasting = React.lazy(() => import("./Componets/DataAnalyticsForecasting"));
const DataAnalyticsBiArchitecture = React.lazy(() => import("./Componets/DataAnalyticsBiArchitecture"));
const DataAnalyticsDimensionalModeling = React.lazy(() => import("./Componets/DataAnalyticsDimensionalModeling"));
const DataAnalyticsPowerQuery = React.lazy(() => import("./Componets/DataAnalyticsPowerQuery"));
const DataAnalyticsPowerBiFundamentals = React.lazy(() => import("./Componets/DataAnalyticsPowerBiFundamentals"));
const DataAnalyticsPowerBiModeling = React.lazy(() => import("./Componets/DataAnalyticsPowerBiModeling"));
const DataAnalyticsDaxFundamentals = React.lazy(() => import("./Componets/DataAnalyticsDaxFundamentals"));
const DataAnalyticsAdvancedDax = React.lazy(() => import("./Componets/DataAnalyticsAdvancedDax"));
const DataAnalyticsPowerBiVisualization = React.lazy(() => import("./Componets/DataAnalyticsPowerBiVisualization"));
const DataAnalyticsPowerBiService = React.lazy(() => import("./Componets/DataAnalyticsPowerBiService"));
const DataAnalyticsTableauBi = React.lazy(() => import("./Componets/DataAnalyticsTableauBi"));
const DataAnalyticsIndustryAnalytics = React.lazy(() => import("./Componets/DataAnalyticsIndustryAnalytics"));
const DataAnalyticsDecisionIntelligence = React.lazy(() => import("./Componets/DataAnalyticsDecisionIntelligence"));
const DataAnalyticsCapstonePortfolio = React.lazy(() => import("./Componets/DataAnalyticsCapstonePortfolio"));
const MachineLearningIntro = React.lazy(() => import("./Componets/MachineLearningIntro"));
const MachineLearningNumpy = React.lazy(() => import("./Componets/MachineLearningNumpy"));
const MachineLearningPandas = React.lazy(() => import("./Componets/MachineLearningPandas"));
const MachineLearningEda = React.lazy(() => import("./Componets/MachineLearningEda"));
const MachineLearningRegression = React.lazy(() => import("./Componets/MachineLearningRegression"));
const MachineLearningAdvancedRegression = React.lazy(() => import("./Componets/MachineLearningAdvancedRegression"));
const MachineLearningClassification = React.lazy(() => import("./Componets/MachineLearningClassification"));
const MachineLearningDecisionTrees = React.lazy(() => import("./Componets/MachineLearningDecisionTrees"));
const MachineLearningEnsemble = React.lazy(() => import("./Componets/MachineLearningEnsemble"));
const MachineLearningSVM = React.lazy(() => import("./Componets/MachineLearningSVM"));
const MachineLearningKNNNaiveBayes = React.lazy(() => import("./Componets/MachineLearningKNNNaiveBayes"));
const MachineLearningModelEvaluation = React.lazy(() => import("./Componets/MachineLearningModelEvaluation"));
const MachineLearningFeatureEngineering = React.lazy(() => import("./Componets/MachineLearningFeatureEngineering"));
const MachineLearningPipelines = React.lazy(() => import("./Componets/MachineLearningPipelines"));
const MachineLearningClustering = React.lazy(() => import("./Componets/MachineLearningClustering"));
const MachineLearningDimensionalityReduction = React.lazy(() => import("./Componets/MachineLearningDimensionalityReduction"));
const MachineLearningAnomalyDetection = React.lazy(() => import("./Componets/MachineLearningAnomalyDetection"));
const MachineLearningRecommendationSystems = React.lazy(() => import("./Componets/MachineLearningRecommendationSystems"));
const MachineLearningTimeSeries = React.lazy(() => import("./Componets/MachineLearningTimeSeries"));
const MachineLearningProbabilisticML = React.lazy(() => import("./Componets/MachineLearningProbabilisticML"));
const MachineLearningStatisticalLearning = React.lazy(() => import("./Componets/MachineLearningStatisticalLearning"));
const MachineLearningHyperparameterXAI = React.lazy(() => import("./Componets/MachineLearningHyperparameterXAI"));
const MachineLearningRealWorldCaseStudies = React.lazy(() => import("./Componets/MachineLearningRealWorldCaseStudies"));
const MachineLearningFinalCapstone = React.lazy(() => import("./Componets/MachineLearningFinalCapstone"));
const DataEngineeringIntro = React.lazy(() => import("./Componets/DataEngineeringIntro"));
const DataEngineeringPython = React.lazy(() => import("./Componets/DataEngineeringPython"));
const DataEngineeringSql = React.lazy(() => import("./Componets/DataEngineeringSql"));
const DataEngineeringModeling = React.lazy(() => import("./Componets/DataEngineeringModeling"));
const DataEngineeringInternals = React.lazy(() => import("./Componets/DataEngineeringInternals"));
const DataEngineeringFormats = React.lazy(() => import("./Componets/DataEngineeringFormats"));
const DataEngineeringWarehousing = React.lazy(() => import("./Componets/DataEngineeringWarehousing"));
const DataEngineeringLakehouse = React.lazy(() => import("./Componets/DataEngineeringLakehouse"));
const DataEngineeringIngestion = React.lazy(() => import("./Componets/DataEngineeringIngestion"));
const DataEngineeringEtlBatch = React.lazy(() => import("./Componets/DataEngineeringEtlBatch"));
const DataEngineeringSpark = React.lazy(() => import("./Componets/DataEngineeringSpark"));
const DataEngineeringAirflow = React.lazy(() => import("./Componets/DataEngineeringAirflow"));
const DataEngineeringDbt = React.lazy(() => import("./Componets/DataEngineeringDbt"));
const DataEngineeringQuality = React.lazy(() => import("./Componets/DataEngineeringQuality"));
const DataEngineeringDistributed = React.lazy(() => import("./Componets/DataEngineeringDistributed"));
const DataEngineeringKafka = React.lazy(() => import("./Componets/DataEngineeringKafka"));
const DataEngineeringStreamProcessing = React.lazy(() => import("./Componets/DataEngineeringStreamProcessing"));
const DataEngineeringCloud = React.lazy(() => import("./Componets/DataEngineeringCloud"));
const DataEngineeringDataOps = React.lazy(() => import("./Componets/DataEngineeringDataOps"));
const DataEngineeringSecurity = React.lazy(() => import("./Componets/DataEngineeringSecurity"));
const DataEngineeringReliability = React.lazy(() => import("./Componets/DataEngineeringReliability"));
const DataEngineeringDataProducts = React.lazy(() => import("./Componets/DataEngineeringDataProducts"));
const DataEngineeringSystemDesign = React.lazy(() => import("./Componets/DataEngineeringSystemDesign"));
const VoiceAssistant = React.lazy(() => import("./Componets/VoiceAssistant"));
import { NovaProvider } from "./Componets/NovaContext";
import { VoiceProvider } from "./voice/VoiceProvider";
import { NavigationProvider } from "./utils/navigation";
import { SHOW_NOVA_AI } from "./config/features";
import AppErrorBoundary from "./Componets/AppErrorBoundary";
import SeoManager from "./Componets/SeoManager";
import CookieConsentBanner from "./Componets/CookieConsentBanner";
import ProtectedRoute from "./Componets/ProtectedRoute";
import PublicOnlyRoute from "./Componets/PublicOnlyRoute";

function ScrollToTop() {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <SeoManager />
        <CookieConsentBanner />
        <AuthProvider>
        <NavigationProvider>
          <VoiceProvider>
            <NovaProvider>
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
            <Route path="/learn" element={<Learning />} />

            {/* OPERATING SYSTEMS MASTER COURSE */}
            <Route path="/learning/os" element={<OSIntro />} />
            <Route path="/learning/os/intro" element={<OSIntro />} />
            <Route path="/learning/operating-systems" element={<OSIntro />} />
            <Route path="/learning/operating-systems/intro" element={<OSIntro />} />
            <Route path="/learning/os/module-1" element={<OSIntro />} />
            <Route path="/learning/os/architecture" element={<OSArchitecture />} />
            <Route path="/learning/os/module-2" element={<OSArchitecture />} />
            <Route path="/learning/os/systems-programming" element={<OSSystemsProgramming />} />
            <Route path="/learning/os/c-programming" element={<OSSystemsProgramming />} />
            <Route path="/learning/os/module-3" element={<OSSystemsProgramming />} />
            <Route path="/learning/os/syscalls" element={<OSSyscalls />} />
            <Route path="/learning/os/system-calls" element={<OSSyscalls />} />
            <Route path="/learning/os/module-4" element={<OSSyscalls />} />
            <Route path="/learning/os/processes" element={<OSProcessLifecycle />} />
            <Route path="/learning/os/process-lifecycle" element={<OSProcessLifecycle />} />
            <Route path="/learning/os/module-5" element={<OSProcessLifecycle />} />
            <Route path="/learning/os/scheduling" element={<OSScheduling />} />
            <Route path="/learning/os/cpu-scheduling" element={<OSScheduling />} />
            <Route path="/learning/os/module-6" element={<OSScheduling />} />
            <Route path="/learning/os/threads" element={<OSThreads />} />
            <Route path="/learning/os/multithreading" element={<OSThreads />} />
            <Route path="/learning/os/module-7" element={<OSThreads />} />
            <Route path="/learning/os/concurrency" element={<OSConcurrency />} />
            <Route path="/learning/os/synchronization" element={<OSConcurrency />} />
            <Route path="/learning/os/deadlocks" element={<OSConcurrency />} />
            <Route path="/learning/os/module-8" element={<OSConcurrency />} />
            <Route path="/learning/os/memory" element={<OSMemory />} />
            <Route path="/learning/os/memory-allocation" element={<OSMemory />} />
            <Route path="/learning/os/module-9" element={<OSMemory />} />
            <Route path="/learning/os/virtual-memory" element={<OSVirtualMemory />} />
            <Route path="/learning/os/paging" element={<OSVirtualMemory />} />
            <Route path="/learning/os/module-10" element={<OSVirtualMemory />} />
            <Route path="/learning/os/demand-paging" element={<OSDemandPaging />} />
            <Route path="/learning/os/page-replacement" element={<OSDemandPaging />} />
            <Route path="/learning/os/module-11" element={<OSDemandPaging />} />
            <Route path="/learning/os/virtualization" element={<OSVirtualization />} />
            <Route path="/learning/os/containers" element={<OSVirtualization />} />
            <Route path="/learning/os/advanced-memory" element={<OSVirtualization />} />
            <Route path="/learning/os/module-12" element={<OSVirtualization />} />
            <Route path="/learning/os/filesystems" element={<OSFilesystems />} />
            <Route path="/learning/os/storage-architecture" element={<OSFilesystems />} />
            <Route path="/learning/os/module-13" element={<OSFilesystems />} />
            <Route path="/learning/os/storage" element={<OSStorage />} />
            <Route path="/learning/os/disk-scheduling" element={<OSStorage />} />
            <Route path="/learning/os/module-14" element={<OSStorage />} />
            <Route path="/learning/os/ipc" element={<OSIPC />} />
            <Route path="/learning/os/pipes" element={<OSIPC />} />
            <Route path="/learning/os/shared-memory" element={<OSIPC />} />
            <Route path="/learning/os/signals" element={<OSIPC />} />
            <Route path="/learning/os/module-15" element={<OSIPC />} />
            <Route path="/learning/os/crash-consistency" element={<OSCrashConsistency />} />
            <Route path="/learning/os/durability" element={<OSCrashConsistency />} />
            <Route path="/learning/os/fsync" element={<OSCrashConsistency />} />
            <Route path="/learning/os/module-16" element={<OSCrashConsistency />} />
            <Route path="/learning/os/kernel-architecture" element={<OSKernelArchitecture />} />
            <Route path="/learning/os/kernel" element={<OSKernelArchitecture />} />
            <Route path="/learning/os/xv6" element={<OSKernelArchitecture />} />
            <Route path="/learning/os/module-17" element={<OSKernelArchitecture />} />
            <Route path="/learning/os/diagnostics" element={<OSPerformanceDiagnostics />} />
            <Route path="/learning/os/performance" element={<OSPerformanceDiagnostics />} />
            <Route path="/learning/os/linux-internals" element={<OSPerformanceDiagnostics />} />
            <Route path="/learning/os/module-18" element={<OSPerformanceDiagnostics />} />
            <Route path="/learning/os/networking" element={<OSNetworking />} />
            <Route path="/learning/os/network-io" element={<OSNetworking />} />
            <Route path="/learning/os/sockets" element={<OSNetworking />} />
            <Route path="/learning/os/module-19" element={<OSNetworking />} />
            <Route path="/learning/os/security" element={<OSSecurity />} />
            <Route path="/learning/os/isolation" element={<OSSecurity />} />
            <Route path="/learning/os/reliability" element={<OSSecurity />} />
            <Route path="/learning/os/module-20" element={<OSSecurity />} />
            <Route path="/learning/os/advanced-sync" element={<OSAdvancedSync />} />
            <Route path="/learning/os/synchronization" element={<OSAdvancedSync />} />
            <Route path="/learning/os/multiprocessor" element={<OSAdvancedSync />} />
            <Route path="/learning/os/lock-free" element={<OSAdvancedSync />} />
            <Route path="/learning/os/module-21" element={<OSAdvancedSync />} />
            <Route path="/learning/os/design-testing" element={<OSDesignTesting />} />
            <Route path="/learning/os/testing" element={<OSDesignTesting />} />
            <Route path="/learning/os/failure-analysis" element={<OSDesignTesting />} />
            <Route path="/learning/os/distributed" element={<OSDesignTesting />} />
            <Route path="/learning/os/module-22" element={<OSDesignTesting />} />
            <Route path="/learning/os/capstone" element={<OSCapstone />} />
            <Route path="/learning/os/xv6-capstone" element={<OSCapstone />} />
            <Route path="/learning/os/module-23" element={<OSCapstone />} />
            <Route path="/learning/os/final-capstone" element={<OSFinalCapstone />} />
            <Route path="/learning/os/capstone-lab" element={<OSFinalCapstone />} />
            <Route path="/learning/os/module-24" element={<OSFinalCapstone />} />
            <Route path="/learn/os" element={<OSIntro />} />
            <Route path="/learn/os/architecture" element={<OSArchitecture />} />
            <Route path="/learn/os/systems-programming" element={<OSSystemsProgramming />} />
            <Route path="/learn/os/c-programming" element={<OSSystemsProgramming />} />
            <Route path="/learn/os/syscalls" element={<OSSyscalls />} />
            <Route path="/learn/os/processes" element={<OSProcessLifecycle />} />
            <Route path="/learn/os/process-lifecycle" element={<OSProcessLifecycle />} />
            <Route path="/learn/os/scheduling" element={<OSScheduling />} />
            <Route path="/learn/os/cpu-scheduling" element={<OSScheduling />} />
            <Route path="/learn/os/threads" element={<OSThreads />} />
            <Route path="/learn/os/multithreading" element={<OSThreads />} />
            <Route path="/learn/os/concurrency" element={<OSConcurrency />} />
            <Route path="/learn/os/synchronization" element={<OSConcurrency />} />
            <Route path="/learn/os/memory" element={<OSMemory />} />
            <Route path="/learn/os/memory-allocation" element={<OSMemory />} />
            <Route path="/learn/os/virtual-memory" element={<OSVirtualMemory />} />
            <Route path="/learn/os/paging" element={<OSVirtualMemory />} />
            <Route path="/learn/os/demand-paging" element={<OSDemandPaging />} />
            <Route path="/learn/os/page-replacement" element={<OSDemandPaging />} />
            <Route path="/learn/os/virtualization" element={<OSVirtualization />} />
            <Route path="/learn/os/containers" element={<OSVirtualization />} />
            <Route path="/learn/os/filesystems" element={<OSFilesystems />} />
            <Route path="/learn/os/storage-architecture" element={<OSFilesystems />} />
            <Route path="/learn/os/storage" element={<OSStorage />} />
            <Route path="/learn/os/disk-scheduling" element={<OSStorage />} />
            <Route path="/learn/os/ipc" element={<OSIPC />} />
            <Route path="/learn/os/pipes" element={<OSIPC />} />
            <Route path="/learn/os/shared-memory" element={<OSIPC />} />
            <Route path="/learn/os/crash-consistency" element={<OSCrashConsistency />} />
            <Route path="/learn/os/durability" element={<OSCrashConsistency />} />
            <Route path="/learn/os/kernel-architecture" element={<OSKernelArchitecture />} />
            <Route path="/learn/os/kernel" element={<OSKernelArchitecture />} />
            <Route path="/learn/os/xv6" element={<OSKernelArchitecture />} />
            <Route path="/learn/os/diagnostics" element={<OSPerformanceDiagnostics />} />
            <Route path="/learn/os/performance" element={<OSPerformanceDiagnostics />} />
            <Route path="/learn/os/linux-internals" element={<OSPerformanceDiagnostics />} />
            <Route path="/learn/os/networking" element={<OSNetworking />} />
            <Route path="/learn/os/network-io" element={<OSNetworking />} />
            <Route path="/learn/os/sockets" element={<OSNetworking />} />
            <Route path="/learn/os/security" element={<OSSecurity />} />
            <Route path="/learn/os/isolation" element={<OSSecurity />} />
            <Route path="/learn/os/reliability" element={<OSSecurity />} />
            <Route path="/learn/os/advanced-sync" element={<OSAdvancedSync />} />
            <Route path="/learn/os/multiprocessor" element={<OSAdvancedSync />} />
            <Route path="/learn/os/lock-free" element={<OSAdvancedSync />} />
            <Route path="/learn/os/design-testing" element={<OSDesignTesting />} />
            <Route path="/learn/os/testing" element={<OSDesignTesting />} />
            <Route path="/learn/os/failure-analysis" element={<OSDesignTesting />} />
            <Route path="/learn/os/capstone" element={<OSCapstone />} />
            <Route path="/learn/os/xv6-capstone" element={<OSCapstone />} />
            <Route path="/learn/os/final-capstone" element={<OSFinalCapstone />} />
            <Route path="/learn/os/capstone-lab" element={<OSFinalCapstone />} />
            <Route path="/learn/operating-systems" element={<OSIntro />} />

            {/* COMPUTER NETWORKS COURSE & SEO ALIAS */}
            <Route path="/learn/networks" element={<NetworkIntro />} />
            <Route path="/learn/computer-networks" element={<NetworkIntro />} />
            <Route path="/learn/networking" element={<NetworkIntro />} />
            <Route path="/learning/networks" element={<NetworkIntro />} />
            <Route path="/learning/networks/intro" element={<NetworkIntro />} />
            <Route path="/learning/networks/fundamentals" element={<NetworkIntro />} />
            <Route path="/learning/networks/module-1" element={<NetworkIntro />} />
            <Route path="/learning/computer-networks" element={<NetworkIntro />} />
            <Route path="/learning/computer-networks/intro" element={<NetworkIntro />} />

            {/* COMPUTER NETWORKS — MODULE 2: NETWORK MODELS (OSI & TCP/IP) */}
            <Route path="/learning/networks/models" element={<NetworkModels />} />
            <Route path="/learning/networks/osi-tcpip" element={<NetworkModels />} />
            <Route path="/learning/networks/module-2" element={<NetworkModels />} />
            <Route path="/learn/networks/models" element={<NetworkModels />} />
            <Route path="/learn/networks/osi-tcpip" element={<NetworkModels />} />

            {/* COMPUTER NETWORKS — MODULE 3: PHYSICAL LAYER & DATA TRANSMISSION */}
            <Route path="/learning/networks/physical" element={<NetworkPhysical />} />
            <Route path="/learning/networks/transmission" element={<NetworkPhysical />} />
            <Route path="/learning/networks/module-3" element={<NetworkPhysical />} />
            <Route path="/learn/networks/physical" element={<NetworkPhysical />} />
            <Route path="/learn/networks/transmission" element={<NetworkPhysical />} />

            {/* COMPUTER NETWORKS — MODULE 4: DATA LINK LAYER & ETHERNET */}
            <Route path="/learning/networks/datalink" element={<NetworkDataLink />} />
            <Route path="/learning/networks/ethernet" element={<NetworkDataLink />} />
            <Route path="/learning/networks/module-4" element={<NetworkDataLink />} />
            <Route path="/learn/networks/datalink" element={<NetworkDataLink />} />
            <Route path="/learn/networks/ethernet" element={<NetworkDataLink />} />

            {/* COMPUTER NETWORKS — MODULE 5: IPV4 ADDRESSING & SUBNETTING */}
            <Route path="/learning/networks/ipv4" element={<NetworkIPv4 />} />
            <Route path="/learning/networks/subnetting" element={<NetworkIPv4 />} />
            <Route path="/learning/networks/addressing" element={<NetworkIPv4 />} />
            <Route path="/learning/networks/module-5" element={<NetworkIPv4 />} />
            <Route path="/learn/networks/ipv4" element={<NetworkIPv4 />} />
            <Route path="/learn/networks/subnetting" element={<NetworkIPv4 />} />

            {/* COMPUTER NETWORKS — MODULE 6: IPV6 & MODERN ADDRESSING */}
            <Route path="/learning/networks/ipv6" element={<NetworkIPv6 />} />
            <Route path="/learning/networks/ipv6-addressing" element={<NetworkIPv6 />} />
            <Route path="/learning/networks/slaac-ndp" element={<NetworkIPv6 />} />
            <Route path="/learning/networks/module-6" element={<NetworkIPv6 />} />
            <Route path="/learn/networks/ipv6" element={<NetworkIPv6 />} />
            <Route path="/learn/networks/ipv6-addressing" element={<NetworkIPv6 />} />

            {/* COMPUTER NETWORKS — MODULE 7: ROUTING & ROUTER ARCHITECTURE */}
            <Route path="/learning/networks/routing" element={<NetworkRouting />} />
            <Route path="/learning/networks/router-architecture" element={<NetworkRouting />} />
            <Route path="/learning/networks/ospf-bgp" element={<NetworkRouting />} />
            <Route path="/learning/networks/module-7" element={<NetworkRouting />} />
            <Route path="/learn/networks/routing" element={<NetworkRouting />} />
            <Route path="/learn/networks/router-architecture" element={<NetworkRouting />} />

            {/* COMPUTER NETWORKS — MODULE 8: ICMP, ARP, DHCP & HOST CONFIGURATION */}
            <Route path="/learning/networks/config" element={<NetworkConfig />} />
            <Route path="/learning/networks/dhcp-arp" element={<NetworkConfig />} />
            <Route path="/learning/networks/icmp-diagnostics" element={<NetworkConfig />} />
            <Route path="/learning/networks/module-8" element={<NetworkConfig />} />
            <Route path="/learn/networks/config" element={<NetworkConfig />} />
            <Route path="/learn/networks/dhcp-arp" element={<NetworkConfig />} />

            {/* COMPUTER NETWORKS — MODULE 9: TCP — RELIABLE TRANSPORT */}
            <Route path="/learning/networks/tcp" element={<NetworkTCP />} />
            <Route path="/learning/networks/tcp-internals" element={<NetworkTCP />} />
            <Route path="/learning/networks/handshake" element={<NetworkTCP />} />
            <Route path="/learning/networks/module-9" element={<NetworkTCP />} />
            <Route path="/learn/networks/tcp" element={<NetworkTCP />} />
            <Route path="/learn/networks/tcp-internals" element={<NetworkTCP />} />

            {/* COMPUTER NETWORKS — MODULE 10: UDP, QUIC & MODERN TRANSPORT */}
            <Route path="/learning/networks/udp" element={<NetworkUDP />} />
            <Route path="/learning/networks/quic" element={<NetworkUDP />} />
            <Route path="/learning/networks/modern-transport" element={<NetworkUDP />} />
            <Route path="/learning/networks/http3" element={<NetworkUDP />} />
            <Route path="/learning/networks/module-10" element={<NetworkUDP />} />
            <Route path="/learn/networks/udp" element={<NetworkUDP />} />
            <Route path="/learn/networks/quic" element={<NetworkUDP />} />

            {/* COMPUTER NETWORKS — MODULE 11: DNS & INTERNET NAMING */}
            <Route path="/learning/networks/dns" element={<NetworkDNS />} />
            <Route path="/learning/networks/dns-resolution" element={<NetworkDNS />} />
            <Route path="/learning/networks/domain-naming" element={<NetworkDNS />} />
            <Route path="/learning/networks/doh-dot" element={<NetworkDNS />} />
            <Route path="/learning/networks/module-11" element={<NetworkDNS />} />
            <Route path="/learn/networks/dns" element={<NetworkDNS />} />
            <Route path="/learn/networks/domain-naming" element={<NetworkDNS />} />

            {/* COMPUTER NETWORKS — MODULE 12: APPLICATION PROTOCOLS & WEB NETWORKING */}
            <Route path="/learning/networks/application-layer" element={<NetworkAppLayer />} />
            <Route path="/learning/networks/http" element={<NetworkAppLayer />} />
            <Route path="/learning/networks/web-protocols" element={<NetworkAppLayer />} />
            <Route path="/learning/networks/module-12" element={<NetworkAppLayer />} />
            <Route path="/learn/networks/application-layer" element={<NetworkAppLayer />} />
            <Route path="/learn/networks/http" element={<NetworkAppLayer />} />

            {/* COMPUTER NETWORKS — MODULE 13: WIRELESS, WI-FI & MOBILE NETWORKING */}
            <Route path="/learning/networks/wireless" element={<NetworkWireless />} />
            <Route path="/learning/networks/wifi" element={<NetworkWireless />} />
            <Route path="/learning/networks/mobile" element={<NetworkWireless />} />
            <Route path="/learning/networks/5g" element={<NetworkWireless />} />
            <Route path="/learning/networks/module-13" element={<NetworkWireless />} />
            <Route path="/learn/networks/wireless" element={<NetworkWireless />} />
            <Route path="/learn/networks/wifi" element={<NetworkWireless />} />

            {/* COMPUTER NETWORKS — MODULE 14: SWITCHING, VLANS & ENTERPRISE LAN DESIGN */}
            <Route path="/learning/networks/switching" element={<NetworkSwitching />} />
            <Route path="/learning/networks/vlans" element={<NetworkSwitching />} />
            <Route path="/learning/networks/lan-design" element={<NetworkSwitching />} />
            <Route path="/learning/networks/stp" element={<NetworkSwitching />} />
            <Route path="/learning/networks/module-14" element={<NetworkSwitching />} />
            <Route path="/learn/networks/switching" element={<NetworkSwitching />} />
            <Route path="/learn/networks/vlans" element={<NetworkSwitching />} />

            {/* COMPUTER NETWORKS — MODULE 15: NETWORK SERVICES, FIREWALLS & ACCESS CONTROL */}
            <Route path="/learning/networks/firewalls" element={<NetworkFirewalls />} />
            <Route path="/learning/networks/security" element={<NetworkFirewalls />} />
            <Route path="/learning/networks/access-control" element={<NetworkFirewalls />} />
            <Route path="/learning/networks/vpn" element={<NetworkFirewalls />} />
            <Route path="/learning/networks/module-15" element={<NetworkFirewalls />} />
            <Route path="/learn/networks/firewalls" element={<NetworkFirewalls />} />
            <Route path="/learn/networks/security" element={<NetworkFirewalls />} />

            {/* COMPUTER NETWORKS — MODULE 16: ENTERPRISE, DATA CENTER & CLOUD NETWORKING */}
            <Route path="/learning/networks/enterprise-cloud" element={<NetworkEnterpriseCloud />} />
            <Route path="/learning/networks/cloud" element={<NetworkEnterpriseCloud />} />
            <Route path="/learning/networks/datacenter" element={<NetworkEnterpriseCloud />} />
            <Route path="/learning/networks/sdn-vxlan" element={<NetworkEnterpriseCloud />} />
            <Route path="/learning/networks/module-16" element={<NetworkEnterpriseCloud />} />
            <Route path="/learn/networks/enterprise-cloud" element={<NetworkEnterpriseCloud />} />
            <Route path="/learn/networks/datacenter" element={<NetworkEnterpriseCloud />} />

            {/* COMPUTER NETWORKS — MODULE 17: NETWORK SECURITY FUNDAMENTALS & THREAT MODELING */}
            <Route path="/learning/networks/threat-modeling" element={<NetworkThreatModeling />} />
            <Route path="/learning/networks/threat-model" element={<NetworkThreatModeling />} />
            <Route path="/learning/networks/cia-triad" element={<NetworkThreatModeling />} />
            <Route path="/learning/networks/stride" element={<NetworkThreatModeling />} />
            <Route path="/learning/networks/module-17" element={<NetworkThreatModeling />} />
            <Route path="/learn/networks/threat-modeling" element={<NetworkThreatModeling />} />

            {/* COMPUTER NETWORKS — MODULE 18: PACKET ANALYSIS & NETWORK RECONNAISSANCE */}
            <Route path="/learning/networks/packet-analysis" element={<NetworkPacketAnalysis />} />
            <Route path="/learning/networks/wireshark" element={<NetworkPacketAnalysis />} />
            <Route path="/learning/networks/tcpdump" element={<NetworkPacketAnalysis />} />
            <Route path="/learning/networks/reconnaissance" element={<NetworkPacketAnalysis />} />
            <Route path="/learning/networks/module-18" element={<NetworkPacketAnalysis />} />
            <Route path="/learn/networks/packet-analysis" element={<NetworkPacketAnalysis />} />

            {/* COMPUTER NETWORKS — MODULE 19: COMMON NETWORK ATTACKS & DEFENSIVE COUNTERMEASURES */}
            <Route path="/learning/networks/attacks-defenses" element={<NetworkAttacksDefenses />} />
            <Route path="/learning/networks/attacks" element={<NetworkAttacksDefenses />} />
            <Route path="/learning/networks/arp-spoofing" element={<NetworkAttacksDefenses />} />
            <Route path="/learning/networks/syn-flood" element={<NetworkAttacksDefenses />} />
            <Route path="/learning/networks/module-19" element={<NetworkAttacksDefenses />} />
            <Route path="/learn/networks/attacks-defenses" element={<NetworkAttacksDefenses />} />

            {/* COMPUTER NETWORKS — MODULE 20: IDS/IPS, SOC MONITORING & INCIDENT RESPONSE */}
            <Route path="/learning/networks/ids-ips-soc" element={<NetworkIdsIpsSoc />} />
            <Route path="/learning/networks/ids-ips" element={<NetworkIdsIpsSoc />} />
            <Route path="/learning/networks/suricata-zeek" element={<NetworkIdsIpsSoc />} />
            <Route path="/learning/networks/soc-monitoring" element={<NetworkIdsIpsSoc />} />
            <Route path="/learning/networks/incident-response" element={<NetworkIdsIpsSoc />} />
            <Route path="/learning/networks/module-20" element={<NetworkIdsIpsSoc />} />
            <Route path="/learn/networks/ids-ips-soc" element={<NetworkIdsIpsSoc />} />

            {/* COMPUTER NETWORKS — MODULE 21: NETWORK PROGRAMMING & AUTOMATION */}
            <Route path="/learning/networks/network-automation" element={<NetworkProgrammingAutomation />} />
            <Route path="/learning/networks/automation" element={<NetworkProgrammingAutomation />} />
            <Route path="/learning/networks/socket-programming" element={<NetworkProgrammingAutomation />} />
            <Route path="/learning/networks/python-networking" element={<NetworkProgrammingAutomation />} />
            <Route path="/learning/networks/netconf-restconf" element={<NetworkProgrammingAutomation />} />
            <Route path="/learning/networks/module-21" element={<NetworkProgrammingAutomation />} />
            <Route path="/learn/networks/network-automation" element={<NetworkProgrammingAutomation />} />

            {/* COMPUTER NETWORKS — MODULE 22: ADVANCED ROUTING, PERFORMANCE & TROUBLESHOOTING */}
            <Route path="/learning/networks/advanced-routing" element={<NetworkAdvancedRouting />} />
            <Route path="/learning/networks/bgp" element={<NetworkAdvancedRouting />} />
            <Route path="/learning/networks/ospf" element={<NetworkAdvancedRouting />} />
            <Route path="/learning/networks/troubleshooting" element={<NetworkAdvancedRouting />} />
            <Route path="/learning/networks/bufferbloat" element={<NetworkAdvancedRouting />} />
            <Route path="/learning/networks/module-22" element={<NetworkAdvancedRouting />} />
            <Route path="/learn/networks/advanced-routing" element={<NetworkAdvancedRouting />} />
            <Route path="/learn/networks/bgp" element={<NetworkAdvancedRouting />} />
            <Route path="/learn/networks/troubleshooting" element={<NetworkAdvancedRouting />} />

            {/* COMPUTER NETWORKS — MODULE 23: MODERN NETWORK SECURITY ARCHITECTURE */}
            <Route path="/learning/networks/security-architecture" element={<NetworkSecurityArchitecture />} />
            <Route path="/learning/networks/zero-trust" element={<NetworkSecurityArchitecture />} />
            <Route path="/learning/networks/microsegmentation" element={<NetworkSecurityArchitecture />} />
            <Route path="/learning/networks/wireguard" element={<NetworkSecurityArchitecture />} />
            <Route path="/learning/networks/module-23" element={<NetworkSecurityArchitecture />} />
            <Route path="/learn/networks/security-architecture" element={<NetworkSecurityArchitecture />} />
            <Route path="/learn/networks/zero-trust" element={<NetworkSecurityArchitecture />} />

            {/* COMPUTER NETWORKS — MODULE 24: FINAL CAPSTONE (NETWORK ENGINEERING & SECURITY LAB) */}
            <Route path="/learning/networks/final-capstone" element={<NetworkFinalCapstone />} />
            <Route path="/learning/networks/capstone" element={<NetworkFinalCapstone />} />
            <Route path="/learning/networks/capstone-project" element={<NetworkFinalCapstone />} />
            <Route path="/learning/networks/network-lab" element={<NetworkFinalCapstone />} />
            <Route path="/learning/networks/module-24" element={<NetworkFinalCapstone />} />
            <Route path="/learn/networks/final-capstone" element={<NetworkFinalCapstone />} />
            <Route path="/learn/networks/capstone" element={<NetworkFinalCapstone />} />

            {/* SYSTEM DESIGN COURSE & SEO ALIAS */}
            <Route path="/learn/system-design" element={<SystemDesignIntro />} />
            <Route path="/learning/system-design" element={<SystemDesignIntro />} />
            <Route path="/learning/system-design/intro" element={<SystemDesignIntro />} />
            <Route path="/learning/system-design/architectural-thinking" element={<SystemDesignIntro />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 2: REQUIREMENTS & CAPACITY ESTIMATION */}
            <Route path="/learning/system-design/requirements" element={<SystemDesignRequirements />} />
            <Route path="/learning/system-design/capacity" element={<SystemDesignRequirements />} />
            <Route path="/learning/system-design/module-2" element={<SystemDesignRequirements />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 3: APIS, PROTOCOLS & NETWORKING */}
            <Route path="/learning/system-design/networking" element={<SystemDesignNetworking />} />
            <Route path="/learning/system-design/apis" element={<SystemDesignNetworking />} />
            <Route path="/learning/system-design/module-3" element={<SystemDesignNetworking />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 4: MONOLITHS & MICROSERVICES */}
            <Route path="/learning/system-design/architecture" element={<SystemDesignArchitecture />} />
            <Route path="/learning/system-design/microservices" element={<SystemDesignArchitecture />} />
            <Route path="/learning/system-design/modular-monolith" element={<SystemDesignArchitecture />} />
            <Route path="/learning/system-design/module-4" element={<SystemDesignArchitecture />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 5: RELATIONAL DATABASES, NOSQL & INDEXING */}
            <Route path="/learning/system-design/databases" element={<SystemDesignDatabases />} />
            <Route path="/learning/system-design/indexing" element={<SystemDesignDatabases />} />
            <Route path="/learning/system-design/sql" element={<SystemDesignDatabases />} />
            <Route path="/learning/system-design/module-5" element={<SystemDesignDatabases />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 6: CACHING STRATEGIES, EVICTION & CONSISTENCY */}
            <Route path="/learning/system-design/caching" element={<SystemDesignCaching />} />
            <Route path="/learning/system-design/redis" element={<SystemDesignCaching />} />
            <Route path="/learning/system-design/cdn" element={<SystemDesignCaching />} />
            <Route path="/learning/system-design/module-6" element={<SystemDesignCaching />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 7: REPLICATION, PARTITIONING & SHARDING */}
            <Route path="/learning/system-design/replication" element={<SystemDesignReplication />} />
            <Route path="/learning/system-design/sharding" element={<SystemDesignReplication />} />
            <Route path="/learning/system-design/partitioning" element={<SystemDesignReplication />} />
            <Route path="/learning/system-design/module-7" element={<SystemDesignReplication />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 8: OBJECT STORAGE, FILE SYSTEMS, SEARCH ENGINES & DATA PIPELINES */}
            <Route path="/learning/system-design/storage" element={<SystemDesignStorage />} />
            <Route path="/learning/system-design/object-storage" element={<SystemDesignStorage />} />
            <Route path="/learning/system-design/file-systems" element={<SystemDesignStorage />} />
            <Route path="/learning/system-design/search-engines" element={<SystemDesignStorage />} />
            <Route path="/learning/system-design/data-pipelines" element={<SystemDesignStorage />} />
            <Route path="/learning/system-design/module-8" element={<SystemDesignStorage />} />
            <Route path="/learn/system-design/storage" element={<SystemDesignStorage />} />
            <Route path="/learn/system-design/module-8" element={<SystemDesignStorage />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 9: DISTRIBUTED SYSTEMS, CLOCKS & TIMEOUTS */}
            <Route path="/learning/system-design/distributed-systems" element={<SystemDesignDistributedSystems />} />
            <Route path="/learning/system-design/clocks" element={<SystemDesignDistributedSystems />} />
            <Route path="/learning/system-design/timeouts" element={<SystemDesignDistributedSystems />} />
            <Route path="/learning/system-design/module-9" element={<SystemDesignDistributedSystems />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 10: CONSISTENCY MODELS, REPLICATION & QUORUMS */}
            <Route path="/learning/system-design/consistency" element={<SystemDesignConsistency />} />
            <Route path="/learning/system-design/quorums" element={<SystemDesignConsistency />} />
            <Route path="/learning/system-design/linearizability" element={<SystemDesignConsistency />} />
            <Route path="/learning/system-design/module-10" element={<SystemDesignConsistency />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 11: CONSENSUS, LEADER ELECTION & COORDINATION */}
            <Route path="/learning/system-design/consensus" element={<SystemDesignConsensus />} />
            <Route path="/learning/system-design/leader-election" element={<SystemDesignConsensus />} />
            <Route path="/learning/system-design/raft" element={<SystemDesignConsensus />} />
            <Route path="/learning/system-design/module-11" element={<SystemDesignConsensus />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 12: MESSAGE QUEUES, EDA & STREAMING */}
            <Route path="/learning/system-design/messaging" element={<SystemDesignMessaging />} />
            <Route path="/learning/system-design/event-driven" element={<SystemDesignMessaging />} />
            <Route path="/learning/system-design/kafka" element={<SystemDesignMessaging />} />
            <Route path="/learning/system-design/module-12" element={<SystemDesignMessaging />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 13: TRANSACTIONS, SAGAS & IDEMPOTENCY */}
            <Route path="/learning/system-design/transactions" element={<SystemDesignTransactions />} />
            <Route path="/learning/system-design/sagas" element={<SystemDesignTransactions />} />
            <Route path="/learning/system-design/idempotency" element={<SystemDesignTransactions />} />
            <Route path="/learning/system-design/module-13" element={<SystemDesignTransactions />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 14: LOAD BALANCING, RATE LIMITING & TRAFFIC */}
            <Route path="/learning/system-design/traffic" element={<SystemDesignTraffic />} />
            <Route path="/learning/system-design/load-balancing" element={<SystemDesignTraffic />} />
            <Route path="/learning/system-design/rate-limiting" element={<SystemDesignTraffic />} />
            <Route path="/learning/system-design/backpressure" element={<SystemDesignTraffic />} />
            <Route path="/learning/system-design/module-14" element={<SystemDesignTraffic />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 15: SCALABILITY & PERFORMANCE MODELING */}
            <Route path="/learning/system-design/scalability" element={<SystemDesignScalability />} />
            <Route path="/learning/system-design/performance" element={<SystemDesignScalability />} />
            <Route path="/learning/system-design/bottlenecks" element={<SystemDesignScalability />} />
            <Route path="/learning/system-design/capacity-planning" element={<SystemDesignScalability />} />
            <Route path="/learning/system-design/module-15" element={<SystemDesignScalability />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 16: MULTI-REGION & DISASTER RECOVERY */}
            <Route path="/learning/system-design/multi-region" element={<SystemDesignMultiRegion />} />
            <Route path="/learning/system-design/disaster-recovery" element={<SystemDesignMultiRegion />} />
            <Route path="/learning/system-design/replication-dr" element={<SystemDesignMultiRegion />} />
            <Route path="/learning/system-design/rto-rpo" element={<SystemDesignMultiRegion />} />
            <Route path="/learning/system-design/module-16" element={<SystemDesignMultiRegion />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 17: RELIABILITY, OBSERVABILITY & RESILIENCE */}
            <Route path="/learning/system-design/reliability" element={<SystemDesignReliability />} />
            <Route path="/learning/system-design/observability" element={<SystemDesignReliability />} />
            <Route path="/learning/system-design/resilience" element={<SystemDesignReliability />} />
            <Route path="/learning/system-design/graceful-degradation" element={<SystemDesignReliability />} />
            <Route path="/learning/system-design/module-17" element={<SystemDesignReliability />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 18: SECURITY & MULTI-TENANT ARCHITECTURE */}
            <Route path="/learning/system-design/security" element={<SystemDesignSecurity />} />
            <Route path="/learning/system-design/multi-tenancy" element={<SystemDesignSecurity />} />
            <Route path="/learning/system-design/authorization" element={<SystemDesignSecurity />} />
            <Route path="/learning/system-design/identity" element={<SystemDesignSecurity />} />
            <Route path="/learning/system-design/module-18" element={<SystemDesignSecurity />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 19: REAL-TIME SYSTEMS, WEBSOCKETS & PRESENCE */}
            <Route path="/learning/system-design/realtime" element={<SystemDesignRealtime />} />
            <Route path="/learning/system-design/websockets" element={<SystemDesignRealtime />} />
            <Route path="/learning/system-design/presence" element={<SystemDesignRealtime />} />
            <Route path="/learning/system-design/notifications" element={<SystemDesignRealtime />} />
            <Route path="/learning/system-design/module-19" element={<SystemDesignRealtime />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 20: SEARCH, FEEDS & RECOMMENDATIONS */}
            <Route path="/learning/system-design/search" element={<SystemDesignSearch />} />
            <Route path="/learning/system-design/feeds" element={<SystemDesignSearch />} />
            <Route path="/learning/system-design/recommendations" element={<SystemDesignSearch />} />
            <Route path="/learning/system-design/cdn" element={<SystemDesignSearch />} />
            <Route path="/learning/system-design/module-20" element={<SystemDesignSearch />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 21: AI SYSTEMS & INFERENCE SERVING */}
            <Route path="/learning/system-design/ai-systems" element={<SystemDesignAIServing />} />
            <Route path="/learning/system-design/inference" element={<SystemDesignAIServing />} />
            <Route path="/learning/system-design/rag" element={<SystemDesignAIServing />} />
            <Route path="/learning/system-design/vector-search" element={<SystemDesignAIServing />} />
            <Route path="/learning/system-design/module-21" element={<SystemDesignAIServing />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 22: CASE STUDIES */}
            <Route path="/learning/system-design/case-studies" element={<SystemDesignCaseStudies />} />
            <Route path="/learning/system-design/url-shortener" element={<SystemDesignCaseStudies />} />
            <Route path="/learning/system-design/chat-service" element={<SystemDesignCaseStudies />} />
            <Route path="/learning/system-design/notification-system" element={<SystemDesignCaseStudies />} />
            <Route path="/learning/system-design/social-feed" element={<SystemDesignCaseStudies />} />
            <Route path="/learning/system-design/module-22" element={<SystemDesignCaseStudies />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 23: ADVANCED CASE STUDIES */}
            <Route path="/learning/system-design/advanced-case-studies" element={<SystemDesignAdvancedCaseStudies />} />
            <Route path="/learning/system-design/video-platform" element={<SystemDesignAdvancedCaseStudies />} />
            <Route path="/learning/system-design/ride-hailing" element={<SystemDesignAdvancedCaseStudies />} />
            <Route path="/learning/system-design/payment-platform" element={<SystemDesignAdvancedCaseStudies />} />
            <Route path="/learning/system-design/ai-service" element={<SystemDesignAdvancedCaseStudies />} />
            <Route path="/learning/system-design/module-23" element={<SystemDesignAdvancedCaseStudies />} />

            {/* SYSTEM DESIGN MASTERCLASS - MODULE 24: FINAL CAPSTONE */}
            <Route path="/learning/system-design/capstone" element={<SystemDesignCapstone />} />
            <Route path="/learning/system-design/final-capstone" element={<SystemDesignCapstone />} />
            <Route path="/learning/system-design/module-24" element={<SystemDesignCapstone />} />

            {/* CLOUD COMPUTING COURSE - MODULE 1: FOUNDATIONS & SEO ALIAS */}
            <Route path="/learn/cloud-computing" element={<CloudComputing />} />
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
            <Route path="/learn/devops" element={<DevOpsLinux />} />
            <Route path="/learning/devops/linux" element={<DevOpsLinux />} />
            <Route path="/learning/devops" element={<DevOpsLinux />} />

            {/* DEVOPS & SRE TRACK - MODULE 2: GIT & ENGINEERING WORKFLOW */}
            <Route path="/learning/devops/git" element={<DevOpsGit />} />

            {/* DEVOPS & SRE TRACK - MODULE 3: DOCKER & CONTAINER SYSTEMS */}
            <Route path="/learning/devops/docker" element={<DevOpsDocker />} />

            {/* DEVOPS & SRE TRACK - MODULE 4: KUBERNETES & DISTRIBUTED SYSTEMS */}
            <Route path="/learning/devops/k8s" element={<DevOpsK8s />} />
            <Route path="/learning/devops/kubernetes" element={<DevOpsK8s />} />

            {/* DEVOPS & SRE TRACK - MODULE 5: INFRASTRUCTURE AS CODE (TERRAFORM) */}
            <Route path="/learning/devops/iac" element={<DevOpsIaC />} />
            <Route path="/learning/devops/terraform" element={<DevOpsIaC />} />

            {/* DEVOPS & SRE TRACK - MODULE 6: CI/CD & GITOPS */}
            <Route path="/learning/devops/cicd" element={<DevOpsCICD />} />
            <Route path="/learning/devops/gitops" element={<DevOpsCICD />} />

            {/* DEVOPS & SRE TRACK - MODULE 7: DEPLOYMENT STRATEGIES */}
            <Route path="/learning/devops/deployment" element={<DevOpsDeployment />} />
            <Route path="/learning/devops/strategies" element={<DevOpsDeployment />} />

            {/* DEVOPS & SRE TRACK - MODULE 9: SITE RELIABILITY ENGINEERING (SRE) */}
            <Route path="/learning/devops/sre" element={<DevOpsSRE />} />

            {/* DEVOPS & SRE TRACK - MODULE 10: PRODUCTION RELIABILITY */}
            <Route path="/learning/devops/reliability" element={<DevOpsReliability />} />
            <Route path="/learning/devops/resilience" element={<DevOpsReliability />} />
            <Route path="/learning/devops/production-reliability" element={<DevOpsReliability />} />

            {/* DEVOPS & SRE TRACK - MODULE 11: DEVSECOPS & SUPPLY CHAIN SECURITY */}
            <Route path="/learning/devops/secops" element={<DevOpsSecOps />} />
            <Route path="/learn/devops/secops" element={<DevOpsSecOps />} />
            <Route path="/learning/devops/devsecops" element={<DevOpsSecOps />} />
            <Route path="/learning/devops/security" element={<DevOpsSecOps />} />
            <Route path="/learning/devops/supply-chain" element={<DevOpsSecOps />} />

            {/* DEVOPS & SRE TRACK - MODULE 12: PLATFORM ENGINEERING & IDP */}
            <Route path="/learning/devops/platform" element={<DevOpsPlatform />} />
            <Route path="/learning/devops/platform-engineering" element={<DevOpsPlatform />} />
            <Route path="/learning/devops/idp" element={<DevOpsPlatform />} />

            {/* DEVOPS & SRE TRACK - MODULE 13: CAPSTONE SRE / DEVOPS PLATFORM */}
            <Route path="/learning/devops/capstone" element={<DevOpsCapstone />} />
            <Route path="/learning/devops/project" element={<DevOpsCapstone />} />
            <Route path="/learning/devops/final" element={<DevOpsCapstone />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 1: INTRODUCTION TO CYBERSECURITY & ETHICAL HACKING */}
            <Route path="/learning/cybersecurity" element={<CybersecurityIntro />} />
            <Route path="/learning/cybersecurity/intro" element={<CybersecurityIntro />} />
            <Route path="/learning/cybersecurity/module-1" element={<CybersecurityIntro />} />
            <Route path="/learning/cybersecurity/ethical-hacking" element={<CybersecurityIntro />} />
            <Route path="/learn/cybersecurity" element={<CybersecurityIntro />} />
            <Route path="/learn/cybersecurity/intro" element={<CybersecurityIntro />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 2: NETWORKING FUNDAMENTALS, TCP/IP, DNS, HTTP/HTTPS */}
            <Route path="/learning/cybersecurity/networking" element={<CybersecurityNetworking />} />
            <Route path="/learning/cybersecurity/module-2" element={<CybersecurityNetworking />} />
            <Route path="/learning/cybersecurity/protocols" element={<CybersecurityNetworking />} />
            <Route path="/learning/cybersecurity/tcp-ip" element={<CybersecurityNetworking />} />
            <Route path="/learning/cybersecurity/dns-http" element={<CybersecurityNetworking />} />
            <Route path="/learn/cybersecurity/networking" element={<CybersecurityNetworking />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 3: LINUX FUNDAMENTALS, WINDOWS INTERNALS & CLI */}
            <Route path="/learning/cybersecurity/systems" element={<CybersecuritySystems />} />
            <Route path="/learning/cybersecurity/module-3" element={<CybersecuritySystems />} />
            <Route path="/learning/cybersecurity/linux-windows" element={<CybersecuritySystems />} />
            <Route path="/learning/cybersecurity/os-internals" element={<CybersecuritySystems />} />
            <Route path="/learn/cybersecurity/systems" element={<CybersecuritySystems />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 4: SECURITY PRINCIPLES, THREAT MODELING, ATTACK SURFACES & RISK MANAGEMENT */}
            <Route path="/learning/cybersecurity/threat-modeling" element={<CybersecurityThreatModeling />} />
            <Route path="/learning/cybersecurity/module-4" element={<CybersecurityThreatModeling />} />
            <Route path="/learning/cybersecurity/security-engineering" element={<CybersecurityThreatModeling />} />
            <Route path="/learning/cybersecurity/risk-management" element={<CybersecurityThreatModeling />} />
            <Route path="/learn/cybersecurity/threat-modeling" element={<CybersecurityThreatModeling />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 5: ETHICAL HACKING METHODOLOGY, SCOPE & RULES OF ENGAGEMENT */}
            <Route path="/learning/cybersecurity/methodology" element={<CybersecurityMethodology />} />
            <Route path="/learning/cybersecurity/module-5" element={<CybersecurityMethodology />} />
            <Route path="/learning/cybersecurity/scope-roe" element={<CybersecurityMethodology />} />
            <Route path="/learning/cybersecurity/rules-of-engagement" element={<CybersecurityMethodology />} />
            <Route path="/learning/cybersecurity/ethical-hacking-methodology" element={<CybersecurityMethodology />} />
            <Route path="/learn/cybersecurity/methodology" element={<CybersecurityMethodology />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 6: OPEN-SOURCE INTELLIGENCE (OSINT) & PASSIVE RECONNAISSANCE */}
            <Route path="/learning/cybersecurity/osint" element={<CybersecurityOSINT />} />
            <Route path="/learning/cybersecurity/module-6" element={<CybersecurityOSINT />} />
            <Route path="/learning/cybersecurity/passive-reconnaissance" element={<CybersecurityOSINT />} />
            <Route path="/learning/cybersecurity/open-source-intelligence" element={<CybersecurityOSINT />} />
            <Route path="/learn/cybersecurity/osint" element={<CybersecurityOSINT />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 7: NETWORK DISCOVERY, PORT SCANNING & SERVICE ENUMERATION */}
            <Route path="/learning/cybersecurity/recon" element={<CybersecurityRecon />} />
            <Route path="/learning/cybersecurity/module-7" element={<CybersecurityRecon />} />
            <Route path="/learning/cybersecurity/network-discovery" element={<CybersecurityRecon />} />
            <Route path="/learning/cybersecurity/port-scanning" element={<CybersecurityRecon />} />
            <Route path="/learning/cybersecurity/service-enumeration" element={<CybersecurityRecon />} />
            <Route path="/learn/cybersecurity/recon" element={<CybersecurityRecon />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 8: VULNERABILITY ASSESSMENT, CVES, CVSS & SECURITY PRIORITIZATION */}
            <Route path="/learning/cybersecurity/vulnerability-assessment" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learning/cybersecurity/module-8" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learning/cybersecurity/cve-cvss" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learning/cybersecurity/cvss" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learning/cybersecurity/security-prioritization" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learning/cybersecurity/scanning" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learn/cybersecurity/vulnerability-assessment" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learn/cybersecurity/module-8" element={<CybersecurityVulnerabilityAssessment />} />
            <Route path="/learn/cybersecurity/cve-cvss" element={<CybersecurityVulnerabilityAssessment />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 9: NETWORK SECURITY, FIREWALLS, IDS/IPS & SEGMENTATION */}
            <Route path="/learning/cybersecurity/network-security" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learning/cybersecurity/module-9" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learning/cybersecurity/firewalls" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learning/cybersecurity/ids-ips" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learning/cybersecurity/segmentation" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learning/cybersecurity/network-defense" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learn/cybersecurity/network-security" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learn/cybersecurity/module-9" element={<CybersecurityNetworkSecurity />} />
            <Route path="/learn/cybersecurity/firewalls" element={<CybersecurityNetworkSecurity />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 10: OPERATING SYSTEM SECURITY, HARDENING & PRIVILEGE MANAGEMENT */}
            <Route path="/learning/cybersecurity/os-security" element={<CybersecurityOSSecurity />} />
            <Route path="/learning/cybersecurity/module-10" element={<CybersecurityOSSecurity />} />
            <Route path="/learning/cybersecurity/hardening" element={<CybersecurityOSSecurity />} />
            <Route path="/learning/cybersecurity/permissions" element={<CybersecurityOSSecurity />} />
            <Route path="/learning/cybersecurity/privilege-management" element={<CybersecurityOSSecurity />} />
            <Route path="/learn/cybersecurity/os-security" element={<CybersecurityOSSecurity />} />
            <Route path="/learn/cybersecurity/module-10" element={<CybersecurityOSSecurity />} />
            <Route path="/learn/cybersecurity/hardening" element={<CybersecurityOSSecurity />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 11: IDENTITY & ACCESS MANAGEMENT, AUTHENTICATION, AUTHORIZATION & MFA */}
            <Route path="/learning/cybersecurity/iam" element={<CybersecurityIAM />} />
            <Route path="/learning/cybersecurity/module-11" element={<CybersecurityIAM />} />
            <Route path="/learning/cybersecurity/identity-access-management" element={<CybersecurityIAM />} />
            <Route path="/learning/cybersecurity/authentication" element={<CybersecurityIAM />} />
            <Route path="/learning/cybersecurity/authorization" element={<CybersecurityIAM />} />
            <Route path="/learning/cybersecurity/mfa" element={<CybersecurityIAM />} />
            <Route path="/learn/cybersecurity/iam" element={<CybersecurityIAM />} />
            <Route path="/learn/cybersecurity/module-11" element={<CybersecurityIAM />} />
            <Route path="/learn/cybersecurity/mfa" element={<CybersecurityIAM />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 12: CRYPTOGRAPHY, ENCRYPTION, HASHING, PKI, TLS & DIGITAL CERTIFICATES */}
            <Route path="/learning/cybersecurity/cryptography" element={<CybersecurityCryptography />} />
            <Route path="/learning/cybersecurity/module-12" element={<CybersecurityCryptography />} />
            <Route path="/learning/cybersecurity/pki" element={<CybersecurityCryptography />} />
            <Route path="/learning/cybersecurity/tls" element={<CybersecurityCryptography />} />
            <Route path="/learning/cybersecurity/certificates" element={<CybersecurityCryptography />} />
            <Route path="/learning/cybersecurity/encryption" element={<CybersecurityCryptography />} />
            <Route path="/learn/cybersecurity/cryptography" element={<CybersecurityCryptography />} />
            <Route path="/learn/cybersecurity/module-12" element={<CybersecurityCryptography />} />
            <Route path="/learn/cybersecurity/pki" element={<CybersecurityCryptography />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 13: WEB APPLICATION ARCHITECTURE, HTTP SESSIONS, COOKIES & BROWSER SECURITY */}
            <Route path="/learning/cybersecurity/web-security" element={<CybersecurityWebSecurity />} />
            <Route path="/learning/cybersecurity/module-13" element={<CybersecurityWebSecurity />} />
            <Route path="/learning/cybersecurity/http-sessions" element={<CybersecurityWebSecurity />} />
            <Route path="/learning/cybersecurity/cookies" element={<CybersecurityWebSecurity />} />
            <Route path="/learning/cybersecurity/browser-security" element={<CybersecurityWebSecurity />} />
            <Route path="/learning/cybersecurity/sop-cors" element={<CybersecurityWebSecurity />} />
            <Route path="/learn/cybersecurity/web-security" element={<CybersecurityWebSecurity />} />
            <Route path="/learn/cybersecurity/module-13" element={<CybersecurityWebSecurity />} />
            <Route path="/learn/cybersecurity/browser-security" element={<CybersecurityWebSecurity />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 14: OWASP TOP 10, INJECTION VULNERABILITIES & SECURE INPUT HANDLING */}
            <Route path="/learning/cybersecurity/owasp-top-10" element={<CybersecurityOWASPTop10 />} />
            <Route path="/learning/cybersecurity/module-14" element={<CybersecurityOWASPTop10 />} />
            <Route path="/learning/cybersecurity/injection" element={<CybersecurityOWASPTop10 />} />
            <Route path="/learning/cybersecurity/secure-coding" element={<CybersecurityOWASPTop10 />} />
            <Route path="/learning/cybersecurity/input-validation" element={<CybersecurityOWASPTop10 />} />
            <Route path="/learn/cybersecurity/owasp-top-10" element={<CybersecurityOWASPTop10 />} />
            <Route path="/learn/cybersecurity/module-14" element={<CybersecurityOWASPTop10 />} />
            <Route path="/learn/cybersecurity/injection" element={<CybersecurityOWASPTop10 />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 15: AUTHENTICATION FLAWS, ACCESS CONTROL & API SECURITY */}
            <Route path="/learning/cybersecurity/auth-api-security" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learning/cybersecurity/module-15" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learning/cybersecurity/api-security" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learning/cybersecurity/access-control" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learning/cybersecurity/bola-idor" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learning/cybersecurity/jwt-security" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learn/cybersecurity/auth-api-security" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learn/cybersecurity/module-15" element={<CybersecurityAuthAPISecurity />} />
            <Route path="/learn/cybersecurity/api-security" element={<CybersecurityAuthAPISecurity />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 16: SECURE CODE REVIEW, TESTING & REMEDIATION */}
            <Route path="/learning/cybersecurity/secure-code-review" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learning/cybersecurity/module-16" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learning/cybersecurity/code-review" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learning/cybersecurity/sast-dast" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learning/cybersecurity/remediation-validation" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learning/cybersecurity/devsecops" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learn/cybersecurity/secure-code-review" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learn/cybersecurity/module-16" element={<CybersecuritySecureCodeReview />} />
            <Route path="/learn/cybersecurity/devsecops" element={<CybersecuritySecureCodeReview />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 17: WIRELESS NETWORK SECURITY & WI-FI DEFENSE */}
            <Route path="/learning/cybersecurity/wireless-security" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learning/cybersecurity/module-17" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learning/cybersecurity/wifi" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learning/cybersecurity/wireless" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learning/cybersecurity/wpa3" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learning/cybersecurity/wids-wips" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learn/cybersecurity/wireless-security" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learn/cybersecurity/module-17" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learn/cybersecurity/wifi" element={<CybersecurityWirelessSecurity />} />
            <Route path="/learn/cybersecurity/wireless" element={<CybersecurityWirelessSecurity />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 18: CLOUD SECURITY, CONTAINERS, IAM POLICIES & MISCONFIGURATION ASSESSMENT */}
            <Route path="/learning/cybersecurity/cloud-security" element={<CybersecurityCloudSecurity />} />
            <Route path="/learning/cybersecurity/module-18" element={<CybersecurityCloudSecurity />} />
            <Route path="/learning/cybersecurity/cloud" element={<CybersecurityCloudSecurity />} />
            <Route path="/learning/cybersecurity/containers" element={<CybersecurityCloudSecurity />} />
            <Route path="/learning/cybersecurity/kubernetes" element={<CybersecurityCloudSecurity />} />
            <Route path="/learning/cybersecurity/iam-policies" element={<CybersecurityCloudSecurity />} />
            <Route path="/learning/cybersecurity/misconfiguration" element={<CybersecurityCloudSecurity />} />
            <Route path="/learn/cybersecurity/cloud-security" element={<CybersecurityCloudSecurity />} />
            <Route path="/learn/cybersecurity/module-18" element={<CybersecurityCloudSecurity />} />
            <Route path="/learn/cybersecurity/containers" element={<CybersecurityCloudSecurity />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 19: MALWARE ANALYSIS, RANSOMWARE DEFENSE & THREAT INTELLIGENCE */}
            <Route path="/learning/cybersecurity/malware-analysis" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learning/cybersecurity/module-19" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learning/cybersecurity/ransomware-defense" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learning/cybersecurity/threat-intelligence" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learning/cybersecurity/malware" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learning/cybersecurity/ransomware" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learning/cybersecurity/threat-intel" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learning/cybersecurity/yara" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learn/cybersecurity/malware-analysis" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learn/cybersecurity/module-19" element={<CybersecurityMalwareAnalysis />} />
            <Route path="/learn/cybersecurity/ransomware-defense" element={<CybersecurityMalwareAnalysis />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 20: SECURITY MONITORING, SIEM, INCIDENT RESPONSE & FORENSICS */}
            <Route path="/learning/cybersecurity/soc-siem" element={<CybersecuritySOCSIEM />} />
            <Route path="/learning/cybersecurity/module-20" element={<CybersecuritySOCSIEM />} />
            <Route path="/learning/cybersecurity/security-monitoring" element={<CybersecuritySOCSIEM />} />
            <Route path="/learning/cybersecurity/siem" element={<CybersecuritySOCSIEM />} />
            <Route path="/learning/cybersecurity/incident-response" element={<CybersecuritySOCSIEM />} />
            <Route path="/learning/cybersecurity/forensics" element={<CybersecuritySOCSIEM />} />
            <Route path="/learning/cybersecurity/digital-forensics" element={<CybersecuritySOCSIEM />} />
            <Route path="/learning/cybersecurity/soc" element={<CybersecuritySOCSIEM />} />
            <Route path="/learn/cybersecurity/soc-siem" element={<CybersecuritySOCSIEM />} />
            <Route path="/learn/cybersecurity/module-20" element={<CybersecuritySOCSIEM />} />
            <Route path="/learn/cybersecurity/security-monitoring" element={<CybersecuritySOCSIEM />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 21: PENETRATION TESTING PLANNING, EVIDENCE COLLECTION & SAFE EXECUTION */}
            <Route path="/learning/cybersecurity/pentest-planning" element={<CybersecurityPentestPlanning />} />
            <Route path="/learning/cybersecurity/module-21" element={<CybersecurityPentestPlanning />} />
            <Route path="/learning/cybersecurity/rules-of-engagement" element={<CybersecurityPentestPlanning />} />
            <Route path="/learning/cybersecurity/penetration-testing" element={<CybersecurityPentestPlanning />} />
            <Route path="/learning/cybersecurity/pentest" element={<CybersecurityPentestPlanning />} />
            <Route path="/learning/cybersecurity/evidence-collection" element={<CybersecurityPentestPlanning />} />
            <Route path="/learn/cybersecurity/pentest-planning" element={<CybersecurityPentestPlanning />} />
            <Route path="/learn/cybersecurity/module-21" element={<CybersecurityPentestPlanning />} />
            <Route path="/learn/cybersecurity/penetration-testing" element={<CybersecurityPentestPlanning />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 22: RED TEAM, BLUE TEAM, DETECTION ENGINEERING & PURPLE TEAM EXERCISES */}
            <Route path="/learning/cybersecurity/red-blue-purple-teams" element={<CybersecurityRedBluePurple />} />
            <Route path="/learning/cybersecurity/purple-team" element={<CybersecurityRedBluePurple />} />
            <Route path="/learning/cybersecurity/module-22" element={<CybersecurityRedBluePurple />} />
            <Route path="/learning/cybersecurity/red-team-blue-team" element={<CybersecurityRedBluePurple />} />
            <Route path="/learning/cybersecurity/detection-engineering" element={<CybersecurityRedBluePurple />} />
            <Route path="/learning/cybersecurity/adversary-emulation" element={<CybersecurityRedBluePurple />} />
            <Route path="/learn/cybersecurity/red-blue-purple-teams" element={<CybersecurityRedBluePurple />} />
            <Route path="/learn/cybersecurity/purple-team" element={<CybersecurityRedBluePurple />} />
            <Route path="/learn/cybersecurity/module-22" element={<CybersecurityRedBluePurple />} />
            <Route path="/learn/cybersecurity/detection-engineering" element={<CybersecurityRedBluePurple />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 23: PROFESSIONAL PENETRATION TESTING REPORTS, RISK RATINGS, REMEDIATION & RETESTING */}
            <Route path="/learning/cybersecurity/pentest-reports" element={<CybersecurityPentestReports />} />
            <Route path="/learning/cybersecurity/module-23" element={<CybersecurityPentestReports />} />
            <Route path="/learning/cybersecurity/cvss-v4" element={<CybersecurityPentestReports />} />
            <Route path="/learning/cybersecurity/remediation-retesting" element={<CybersecurityPentestReports />} />
            <Route path="/learning/cybersecurity/penetration-testing-reports" element={<CybersecurityPentestReports />} />
            <Route path="/learn/cybersecurity/pentest-reports" element={<CybersecurityPentestReports />} />
            <Route path="/learn/cybersecurity/module-23" element={<CybersecurityPentestReports />} />
            <Route path="/learn/cybersecurity/remediation-retesting" element={<CybersecurityPentestReports />} />
            <Route path="/learn/cybersecurity/cvss-v4" element={<CybersecurityPentestReports />} />

            {/* CYBERSECURITY MASTERCLASS - MODULE 24: FINAL CAPSTONE (ASSESS, DOCUMENT, SECURE, RETEST & DEFEND) */}
            <Route path="/learning/cybersecurity/final-capstone" element={<CybersecurityFinalCapstone />} />
            <Route path="/learning/cybersecurity/module-24" element={<CybersecurityFinalCapstone />} />
            <Route path="/learning/cybersecurity/capstone" element={<CybersecurityFinalCapstone />} />
            <Route path="/learning/cybersecurity/project" element={<CybersecurityFinalCapstone />} />
            <Route path="/learn/cybersecurity/final-capstone" element={<CybersecurityFinalCapstone />} />
            <Route path="/learn/cybersecurity/module-24" element={<CybersecurityFinalCapstone />} />
            <Route path="/learn/cybersecurity/capstone" element={<CybersecurityFinalCapstone />} />

            
                        {/* DIRECT SEO & CURRICULUM COURSE ALIASES */}
            <Route path="/courses/artificial-intelligence" element={<AIFoundations />} />
            <Route path="/courses/generative-ai" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai/generative-ai" element={<AITransformerArchitecture />} />

            {/* AI ENGINEERING & GENERATIVE AI TRACK - MODULE 1: FOUNDATIONS & PYTHON FOR AI */}
            <Route path="/learning/ai" element={<AIFoundations />} />
            <Route path="/learning/ai/intro" element={<AIFoundations />} />
            <Route path="/learning/ai/foundations" element={<AIFoundations />} />
            <Route path="/learning/ai/python" element={<AIFoundations />} />
            <Route path="/learning/ai/module-1" element={<AIFoundations />} />
            <Route path="/learning/ai-engineering" element={<AIFoundations />} />
            <Route path="/learning/ai-engineering/intro" element={<AIFoundations />} />
            <Route path="/learning/ai-engineering/foundations" element={<AIFoundations />} />
            <Route path="/learning/ai-engineering/python" element={<AIFoundations />} />
            <Route path="/learning/ai-engineering/module-1" element={<AIFoundations />} />
            <Route path="/learn/ai" element={<AIFoundations />} />
            <Route path="/learn/ai/foundations" element={<AIFoundations />} />
            <Route path="/learn/ai-engineering" element={<AIFoundations />} />

            {/* AI ENGINEERING TRACK - MODULE 2: MATHEMATICS FOR AI & MACHINE LEARNING */}
            <Route path="/learning/ai/math" element={<AIMathematics />} />
            <Route path="/learning/ai/math-for-ai" element={<AIMathematics />} />
            <Route path="/learning/ai/mathematics" element={<AIMathematics />} />
            <Route path="/learning/ai/module-2" element={<AIMathematics />} />
            <Route path="/learning/ai/linear-algebra" element={<AIMathematics />} />
            <Route path="/learning/ai-engineering/math" element={<AIMathematics />} />
            <Route path="/learning/ai-engineering/math-for-ai" element={<AIMathematics />} />
            <Route path="/learning/ai-engineering/mathematics" element={<AIMathematics />} />
            <Route path="/learning/ai-engineering/module-2" element={<AIMathematics />} />
            <Route path="/learn/ai/math" element={<AIMathematics />} />
            <Route path="/learn/ai/math-for-ai" element={<AIMathematics />} />
            <Route path="/learn/ai/mathematics" element={<AIMathematics />} />

            {/* AI ENGINEERING TRACK - MODULE 3: MACHINE LEARNING FUNDAMENTALS */}
            <Route path="/learning/ai/machine-learning" element={<AIMachineLearning />} />
            <Route path="/learning/ai/ml" element={<AIMachineLearning />} />
            <Route path="/learning/ai/module-3" element={<AIMachineLearning />} />
            <Route path="/learning/ai/scikit-learn" element={<AIMachineLearning />} />
            <Route path="/learning/ai-engineering/machine-learning" element={<AIMachineLearning />} />
            <Route path="/learning/ai-engineering/ml" element={<AIMachineLearning />} />
            <Route path="/learning/ai-engineering/module-3" element={<AIMachineLearning />} />
            <Route path="/learn/ai/machine-learning" element={<AIMachineLearning />} />
            <Route path="/learn/ai/ml" element={<AIMachineLearning />} />

            {/* AI ENGINEERING TRACK - MODULE 4: DEEP LEARNING & NEURAL NETWORK ENGINEERING */}
            <Route path="/learning/ai/deep-learning" element={<AIDeepLearning />} />
            <Route path="/learning/ai/neural-networks" element={<AIDeepLearning />} />
            <Route path="/learning/ai/pytorch" element={<AIDeepLearning />} />
            <Route path="/learning/ai/module-4" element={<AIDeepLearning />} />
            <Route path="/learning/ai-engineering/deep-learning" element={<AIDeepLearning />} />
            <Route path="/learning/ai-engineering/neural-networks" element={<AIDeepLearning />} />
            <Route path="/learning/ai-engineering/pytorch" element={<AIDeepLearning />} />
            <Route path="/learning/ai-engineering/module-4" element={<AIDeepLearning />} />
            <Route path="/learn/ai/deep-learning" element={<AIDeepLearning />} />
            <Route path="/learn/ai/neural-networks" element={<AIDeepLearning />} />
            <Route path="/learn/ai/pytorch" element={<AIDeepLearning />} />

            {/* AI ENGINEERING TRACK - MODULE 5: NATURAL LANGUAGE PROCESSING (NLP) ENGINEERING */}
            <Route path="/learning/ai/nlp" element={<AINaturalLanguageProcessing />} />
            <Route path="/learning/ai/natural-language-processing" element={<AINaturalLanguageProcessing />} />
            <Route path="/learning/ai/text-processing" element={<AINaturalLanguageProcessing />} />
            <Route path="/learning/ai/embeddings" element={<AINaturalLanguageProcessing />} />
            <Route path="/learning/ai/module-5" element={<AINaturalLanguageProcessing />} />
            <Route path="/learning/ai-engineering/nlp" element={<AINaturalLanguageProcessing />} />
            <Route path="/learning/ai-engineering/natural-language-processing" element={<AINaturalLanguageProcessing />} />
            <Route path="/learning/ai-engineering/module-5" element={<AINaturalLanguageProcessing />} />
            <Route path="/learn/ai/nlp" element={<AINaturalLanguageProcessing />} />
            <Route path="/learn/ai/natural-language-processing" element={<AINaturalLanguageProcessing />} />

            {/* AI ENGINEERING TRACK - MODULE 6: TRANSFORMER ARCHITECTURE FROM SCRATCH */}
            <Route path="/learning/ai/transformers" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai/transformer" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai/attention" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai/module-6" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai-engineering/transformers" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai-engineering/transformer" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai-engineering/attention" element={<AITransformerArchitecture />} />
            <Route path="/learning/ai-engineering/module-6" element={<AITransformerArchitecture />} />
            <Route path="/learn/ai/transformers" element={<AITransformerArchitecture />} />
            <Route path="/learn/ai/transformer" element={<AITransformerArchitecture />} />

            {/* AI ENGINEERING TRACK - MODULE 7: LARGE LANGUAGE MODELS (GPT, LLAMA, QWEN) */}
            <Route path="/learning/ai/llms" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai/llm" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai/gpt" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai/llama" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai/qwen" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai/large-language-models" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai/module-7" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai-engineering/llms" element={<AILargeLanguageModels />} />
            <Route path="/learning/ai-engineering/module-7" element={<AILargeLanguageModels />} />
            <Route path="/learn/ai/llms" element={<AILargeLanguageModels />} />

            {/* AI ENGINEERING TRACK - MODULE 8: LLM TRAINING & FINE-TUNING FOUNDATIONS (LORA & QLORA) */}
            <Route path="/learning/ai/fine-tuning" element={<AILlmFineTuning />} />
            <Route path="/learning/ai/sft" element={<AILlmFineTuning />} />
            <Route path="/learning/ai/lora" element={<AILlmFineTuning />} />
            <Route path="/learning/ai/qlora" element={<AILlmFineTuning />} />
            <Route path="/learning/ai/module-8" element={<AILlmFineTuning />} />
            <Route path="/learning/ai-engineering/fine-tuning" element={<AILlmFineTuning />} />
            <Route path="/learning/ai-engineering/module-8" element={<AILlmFineTuning />} />
            <Route path="/learn/ai/fine-tuning" element={<AILlmFineTuning />} />
            <Route path="/learn/ai/lora" element={<AILlmFineTuning />} />
            <Route path="/learn/ai/qlora" element={<AILlmFineTuning />} />

            {/* AI ENGINEERING TRACK - MODULE 9: PROMPT ENGINEERING & STRUCTURED LLM OUTPUTS */}
            <Route path="/learning/ai/prompt-engineering" element={<AILlmPromptEngineering />} />
            <Route path="/learning/ai/prompts" element={<AILlmPromptEngineering />} />
            <Route path="/learning/ai/prompting" element={<AILlmPromptEngineering />} />
            <Route path="/learning/ai/structured-outputs" element={<AILlmPromptEngineering />} />
            <Route path="/learning/ai/module-9" element={<AILlmPromptEngineering />} />
            <Route path="/learning/ai-engineering/prompt-engineering" element={<AILlmPromptEngineering />} />
            <Route path="/learning/ai-engineering/module-9" element={<AILlmPromptEngineering />} />
            <Route path="/learn/ai/prompt-engineering" element={<AILlmPromptEngineering />} />
            <Route path="/learn/ai/structured-outputs" element={<AILlmPromptEngineering />} />

            {/* AI ENGINEERING TRACK - MODULE 10: EMBEDDINGS, VECTOR DATABASES & SEMANTIC SEARCH */}
            <Route path="/learning/ai/vector-databases" element={<AIVectorDatabases />} />
            <Route path="/learning/ai/embeddings" element={<AIVectorDatabases />} />
            <Route path="/learning/ai/semantic-search" element={<AIVectorDatabases />} />
            <Route path="/learning/ai/faiss" element={<AIVectorDatabases />} />
            <Route path="/learning/ai/chroma" element={<AIVectorDatabases />} />
            <Route path="/learning/ai/module-10" element={<AIVectorDatabases />} />
            <Route path="/learning/ai-engineering/vector-databases" element={<AIVectorDatabases />} />
            <Route path="/learning/ai-engineering/module-10" element={<AIVectorDatabases />} />
            <Route path="/learn/ai/vector-databases" element={<AIVectorDatabases />} />
            <Route path="/learn/ai/embeddings" element={<AIVectorDatabases />} />

            {/* AI ENGINEERING TRACK - MODULE 11: RETRIEVAL-AUGMENTED GENERATION (RAG) ENGINEERING */}
            <Route path="/learning/ai/rag-architecture" element={<AIRagEngineering />} />
            <Route path="/learning/ai/rag" element={<AIRagEngineering />} />
            <Route path="/learning/ai/rag-engineering" element={<AIRagEngineering />} />
            <Route path="/learning/ai/retrieval-augmented-generation" element={<AIRagEngineering />} />
            <Route path="/learning/ai/module-11" element={<AIRagEngineering />} />
            <Route path="/learning/ai-engineering/rag-architecture" element={<AIRagEngineering />} />
            <Route path="/learning/ai-engineering/module-11" element={<AIRagEngineering />} />
            <Route path="/learn/ai/rag-architecture" element={<AIRagEngineering />} />
            <Route path="/learn/ai/rag" element={<AIRagEngineering />} />

            {/* AI ENGINEERING TRACK - MODULE 12: MULTIMODAL GENERATIVE AI */}
            <Route path="/learning/ai/multimodal-ai" element={<AIMultimodal />} />
            <Route path="/learning/ai/multimodal" element={<AIMultimodal />} />
            <Route path="/learning/ai/vision-language" element={<AIMultimodal />} />
            <Route path="/learning/ai/speech-audio" element={<AIMultimodal />} />
            <Route path="/learning/ai/module-12" element={<AIMultimodal />} />
            <Route path="/learning/ai-engineering/multimodal-ai" element={<AIMultimodal />} />
            <Route path="/learning/ai-engineering/module-12" element={<AIMultimodal />} />
            <Route path="/learn/ai/multimodal-ai" element={<AIMultimodal />} />
            <Route path="/learn/ai/multimodal" element={<AIMultimodal />} />

            {/* AI ENGINEERING TRACK - MODULE 13: AI AGENTS & TOOL-CALLING SYSTEMS */}
            <Route path="/learning/ai/ai-agents" element={<AIAgents />} />
            <Route path="/learning/ai/agents" element={<AIAgents />} />
            <Route path="/learning/ai/tool-calling" element={<AIAgents />} />
            <Route path="/learning/ai/mcp" element={<AIAgents />} />
            <Route path="/learning/ai/module-13" element={<AIAgents />} />
            <Route path="/learning/ai-engineering/ai-agents" element={<AIAgents />} />
            <Route path="/learning/ai-engineering/module-13" element={<AIAgents />} />
            <Route path="/learn/ai/ai-agents" element={<AIAgents />} />
            <Route path="/learn/ai/agents" element={<AIAgents />} />

            {/* AI ENGINEERING TRACK - MODULE 14: MULTI-AGENT AI SYSTEMS & ORCHESTRATION */}
            <Route path="/learning/ai/multi-agent-systems" element={<AIMultiAgent />} />
            <Route path="/learning/ai/multi-agent" element={<AIMultiAgent />} />
            <Route path="/learning/ai/multiagent" element={<AIMultiAgent />} />
            <Route path="/learning/ai/agent-orchestration" element={<AIMultiAgent />} />
            <Route path="/learning/ai/a2a" element={<AIMultiAgent />} />
            <Route path="/learning/ai/module-14" element={<AIMultiAgent />} />
            <Route path="/learning/ai-engineering/multi-agent-systems" element={<AIMultiAgent />} />
            <Route path="/learning/ai-engineering/module-14" element={<AIMultiAgent />} />
            <Route path="/learn/ai/multi-agent-systems" element={<AIMultiAgent />} />
            <Route path="/learn/ai/multi-agent" element={<AIMultiAgent />} />

            {/* AI ENGINEERING TRACK - MODULE 15: ADVANCED RAG & KNOWLEDGE ENGINEERING */}
            <Route path="/learning/ai/graph-rag" element={<AIGraphRag />} />
            <Route path="/learning/ai/advanced-rag" element={<AIGraphRag />} />
            <Route path="/learning/ai/knowledge-graphs" element={<AIGraphRag />} />
            <Route path="/learning/ai/knowledge-engineering" element={<AIGraphRag />} />
            <Route path="/learning/ai/graphrag" element={<AIGraphRag />} />
            <Route path="/learning/ai/module-15" element={<AIGraphRag />} />
            <Route path="/learning/ai-engineering/graph-rag" element={<AIGraphRag />} />
            <Route path="/learning/ai-engineering/module-15" element={<AIGraphRag />} />
            <Route path="/learn/ai/graph-rag" element={<AIGraphRag />} />
            <Route path="/learn/ai/advanced-rag" element={<AIGraphRag />} />

            {/* AI ENGINEERING TRACK - MODULE 16: AI EVALUATION, ALIGNMENT & SAFETY ENGINEERING */}
            <Route path="/learning/ai/llm-evaluation" element={<AIEvaluationSafety />} />
            <Route path="/learning/ai/ai-evaluation" element={<AIEvaluationSafety />} />
            <Route path="/learning/ai/alignment-safety" element={<AIEvaluationSafety />} />
            <Route path="/learning/ai/evaluation-safety" element={<AIEvaluationSafety />} />
            <Route path="/learning/ai/safety-engineering" element={<AIEvaluationSafety />} />
            <Route path="/learning/ai/module-16" element={<AIEvaluationSafety />} />
            <Route path="/learning/ai-engineering/llm-evaluation" element={<AIEvaluationSafety />} />
            <Route path="/learning/ai-engineering/module-16" element={<AIEvaluationSafety />} />
            <Route path="/learn/ai/llm-evaluation" element={<AIEvaluationSafety />} />
            <Route path="/learn/ai/ai-evaluation" element={<AIEvaluationSafety />} />

            {/* AI ENGINEERING TRACK - MODULE 17: LLM INFERENCE & MODEL SERVING ENGINEERING */}
            <Route path="/learning/ai/inference-serving" element={<AIInferenceServing />} />
            <Route path="/learning/ai/llm-inference" element={<AIInferenceServing />} />
            <Route path="/learning/ai/model-serving" element={<AIInferenceServing />} />
            <Route path="/learning/ai/vllm" element={<AIInferenceServing />} />
            <Route path="/learning/ai/vllm-optimization" element={<AIInferenceServing />} />
            <Route path="/learning/ai/module-17" element={<AIInferenceServing />} />
            <Route path="/learning/ai-engineering/inference-serving" element={<AIInferenceServing />} />
            <Route path="/learning/ai-engineering/module-17" element={<AIInferenceServing />} />
            <Route path="/learn/ai/inference-serving" element={<AIInferenceServing />} />
            <Route path="/learn/ai/llm-inference" element={<AIInferenceServing />} />

            {/* AI ENGINEERING TRACK - MODULE 18: AI BACKEND ENGINEERING & API DEVELOPMENT */}
            <Route path="/learning/ai/backend-engineering" element={<AIBackendEngineering />} />
            <Route path="/learning/ai/ai-backend" element={<AIBackendEngineering />} />
            <Route path="/learning/ai/fastapi" element={<AIBackendEngineering />} />
            <Route path="/learning/ai/api-development" element={<AIBackendEngineering />} />
            <Route path="/learning/ai/module-18" element={<AIBackendEngineering />} />
            <Route path="/learning/ai-engineering/backend-engineering" element={<AIBackendEngineering />} />
            <Route path="/learning/ai-engineering/module-18" element={<AIBackendEngineering />} />
            <Route path="/learn/ai/backend-engineering" element={<AIBackendEngineering />} />
            <Route path="/learn/ai/ai-backend" element={<AIBackendEngineering />} />

            {/* AI ENGINEERING TRACK - MODULE 19: AI MLOPS, DEPLOYMENT & CI/CD */}
            <Route path="/learning/ai/mlops-deployment" element={<AIMlopsDeployment />} />
            <Route path="/learning/ai/mlops" element={<AIMlopsDeployment />} />
            <Route path="/learning/ai/mlops-llmops" element={<AIMlopsDeployment />} />
            <Route path="/learning/ai/deployment" element={<AIMlopsDeployment />} />
            <Route path="/learning/ai/cicd" element={<AIMlopsDeployment />} />
            <Route path="/learning/ai/module-19" element={<AIMlopsDeployment />} />
            <Route path="/learning/ai-engineering/mlops-deployment" element={<AIMlopsDeployment />} />
            <Route path="/learning/ai-engineering/module-19" element={<AIMlopsDeployment />} />
            <Route path="/learn/ai/mlops-deployment" element={<AIMlopsDeployment />} />
            <Route path="/learn/ai/mlops" element={<AIMlopsDeployment />} />

            {/* AI ENGINEERING TRACK - MODULE 20: AI SCALABILITY, OPTIMIZATION & OBSERVABILITY */}
            <Route path="/learning/ai/scalability-optimization" element={<AIScalabilityOptimization />} />
            <Route path="/learning/ai/scalability" element={<AIScalabilityOptimization />} />
            <Route path="/learning/ai/optimization" element={<AIScalabilityOptimization />} />
            <Route path="/learning/ai/observability" element={<AIScalabilityOptimization />} />
            <Route path="/learning/ai/module-20" element={<AIScalabilityOptimization />} />
            <Route path="/learning/ai-engineering/scalability-optimization" element={<AIScalabilityOptimization />} />
            <Route path="/learning/ai-engineering/module-20" element={<AIScalabilityOptimization />} />
            <Route path="/learn/ai/scalability-optimization" element={<AIScalabilityOptimization />} />
            <Route path="/learn/ai/scalability" element={<AIScalabilityOptimization />} />

            {/* AI ENGINEERING TRACK - MODULE 21: FINE-TUNING LLMS FOR DOMAIN-SPECIFIC APPLICATIONS */}
            <Route path="/learning/ai/fine-tuning-domain" element={<AIFineTuningDomain />} />
            <Route path="/learning/ai/domain-fine-tuning" element={<AIFineTuningDomain />} />
            <Route path="/learning/ai/lora-qlora" element={<AIFineTuningDomain />} />
            <Route path="/learning/ai/fine-tuning-llms" element={<AIFineTuningDomain />} />
            <Route path="/learning/ai/module-21" element={<AIFineTuningDomain />} />
            <Route path="/learning/ai-engineering/fine-tuning-domain" element={<AIFineTuningDomain />} />
            <Route path="/learning/ai-engineering/module-21" element={<AIFineTuningDomain />} />
            <Route path="/learn/ai/fine-tuning-domain" element={<AIFineTuningDomain />} />
            <Route path="/learn/ai/domain-fine-tuning" element={<AIFineTuningDomain />} />

            {/* AI ENGINEERING TRACK - MODULE 22: BUILDING SMALL LANGUAGE MODELS FROM SCRATCH */}
            <Route path="/learning/ai/scratch-slm" element={<AIScratchLlm />} />
            <Route path="/learning/ai/small-language-models" element={<AIScratchLlm />} />
            <Route path="/learning/ai/tiny-gpt" element={<AIScratchLlm />} />
            <Route path="/learning/ai/building-slm" element={<AIScratchLlm />} />
            <Route path="/learning/ai/slm-from-scratch" element={<AIScratchLlm />} />
            <Route path="/learning/ai/module-22" element={<AIScratchLlm />} />
            <Route path="/learning/ai-engineering/scratch-slm" element={<AIScratchLlm />} />
            <Route path="/learning/ai-engineering/module-22" element={<AIScratchLlm />} />
            <Route path="/learn/ai/scratch-slm" element={<AIScratchLlm />} />
            <Route path="/learn/ai/tiny-gpt" element={<AIScratchLlm />} />

            {/* AI ENGINEERING TRACK - MODULE 23: AI SYSTEM DESIGN & REAL-WORLD ARCHITECTURE */}
            <Route path="/learning/ai/system-design" element={<AISystemDesign />} />
            <Route path="/learning/ai/ai-system-design" element={<AISystemDesign />} />
            <Route path="/learning/ai/architecture" element={<AISystemDesign />} />
            <Route path="/learning/ai/module-23" element={<AISystemDesign />} />
            <Route path="/learning/ai-engineering/system-design" element={<AISystemDesign />} />
            <Route path="/learning/ai-engineering/ai-system-design" element={<AISystemDesign />} />
            <Route path="/learning/ai-engineering/module-23" element={<AISystemDesign />} />
            <Route path="/learn/ai/system-design" element={<AISystemDesign />} />
            <Route path="/learn/ai/ai-system-design" element={<AISystemDesign />} />

            {/* AI ENGINEERING TRACK - MODULE 24: FINAL AI ENGINEERING CAPSTONE */}
            <Route path="/learning/ai/final-capstone" element={<AIFinalCapstone />} />
            <Route path="/learning/ai/capstone" element={<AIFinalCapstone />} />
            <Route path="/learning/ai/ai-capstone" element={<AIFinalCapstone />} />
            <Route path="/learning/ai/module-24" element={<AIFinalCapstone />} />
            <Route path="/learning/ai-engineering/final-capstone" element={<AIFinalCapstone />} />
            <Route path="/learning/ai-engineering/capstone" element={<AIFinalCapstone />} />
            <Route path="/learning/ai-engineering/module-24" element={<AIFinalCapstone />} />
            <Route path="/learn/ai/final-capstone" element={<AIFinalCapstone />} />
            <Route path="/learn/ai/capstone" element={<AIFinalCapstone />} />

            {/* BLOCKCHAIN TECHNOLOGY & DECENTRALIZED SYSTEMS */}
            <Route path="/learning/blockchain" element={<BlockchainIntro />} />
            <Route path="/learning/blockchain/intro" element={<BlockchainIntro />} />
            <Route path="/learning/blockchain/module-1" element={<BlockchainIntro />} />
            <Route path="/learning/blockchain-technology" element={<BlockchainIntro />} />
            <Route path="/courses/blockchain" element={<BlockchainIntro />} />
            <Route path="/courses/blockchain-technology" element={<BlockchainIntro />} />
            <Route path="/learn/blockchain" element={<BlockchainIntro />} />
            <Route path="/learn/blockchain/intro" element={<BlockchainIntro />} />
            <Route path="/learning/blockchain/cryptography" element={<BlockchainCryptography />} />
            <Route path="/learning/blockchain/crypto" element={<BlockchainCryptography />} />
            <Route path="/learning/blockchain/module-2" element={<BlockchainCryptography />} />
            <Route path="/learn/blockchain/cryptography" element={<BlockchainCryptography />} />
            <Route path="/learn/blockchain/crypto" element={<BlockchainCryptography />} />
            <Route path="/learning/blockchain/consensus" element={<BlockchainConsensus />} />
            <Route path="/learning/blockchain/distributed-systems" element={<BlockchainConsensus />} />
            <Route path="/learning/blockchain/module-3" element={<BlockchainConsensus />} />
            <Route path="/learn/blockchain/consensus" element={<BlockchainConsensus />} />
            <Route path="/learn/blockchain/distributed-systems" element={<BlockchainConsensus />} />
            <Route path="/learning/blockchain/bitcoin-utxo" element={<BlockchainBitcoin />} />
            <Route path="/learning/blockchain/bitcoin" element={<BlockchainBitcoin />} />
            <Route path="/learning/blockchain/transactions" element={<BlockchainBitcoin />} />
            <Route path="/learning/blockchain/module-4" element={<BlockchainBitcoin />} />
            <Route path="/learn/blockchain/bitcoin-utxo" element={<BlockchainBitcoin />} />
            <Route path="/learn/blockchain/bitcoin" element={<BlockchainBitcoin />} />
            <Route path="/learning/blockchain/ethereum-evm" element={<BlockchainEthereum />} />
            <Route path="/learning/blockchain/ethereum" element={<BlockchainEthereum />} />
            <Route path="/learning/blockchain/module-5" element={<BlockchainEthereum />} />
            <Route path="/learn/blockchain/ethereum-evm" element={<BlockchainEthereum />} />
            <Route path="/learn/blockchain/ethereum" element={<BlockchainEthereum />} />

            {/* BLOCKCHAIN TECHNOLOGY - MODULE 6: ETHEREUM VIRTUAL MACHINE (EVM) */}
            <Route path="/learning/blockchain/evm-internals" element={<BlockchainEVM />} />
            <Route path="/learning/blockchain/evm" element={<BlockchainEVM />} />
            <Route path="/learning/blockchain/module-6" element={<BlockchainEVM />} />
            <Route path="/learn/blockchain/evm-internals" element={<BlockchainEVM />} />
            <Route path="/learn/blockchain/evm" element={<BlockchainEVM />} />

            {/* BLOCKCHAIN TECHNOLOGY - MODULE 7: SOLIDITY PROGRAMMING FUNDAMENTALS */}
            <Route path="/learning/blockchain/solidity" element={<BlockchainSolidity />} />
            <Route path="/learning/blockchain/solidity-fundamentals" element={<BlockchainSolidity />} />
            <Route path="/learning/blockchain/module-7" element={<BlockchainSolidity />} />
            <Route path="/learn/blockchain/solidity" element={<BlockchainSolidity />} />
            <Route path="/learn/blockchain/solidity-fundamentals" element={<BlockchainSolidity />} />

            {/* BLOCKCHAIN TECHNOLOGY - MODULE 8: ADVANCED SOLIDITY & SMART CONTRACT DESIGN */}
            <Route path="/learning/blockchain/advanced-solidity" element={<BlockchainAdvancedSolidity />} />
            <Route path="/learning/blockchain/smart-contract-design" element={<BlockchainAdvancedSolidity />} />
            <Route path="/learning/blockchain/module-8" element={<BlockchainAdvancedSolidity />} />
            <Route path="/learning/blockchain/dapps-web3" element={<BlockchainAdvancedSolidity />} />
            <Route path="/learn/blockchain/advanced-solidity" element={<BlockchainAdvancedSolidity />} />
            <Route path="/learn/blockchain/smart-contract-design" element={<BlockchainAdvancedSolidity />} />
            <Route path="/learn/blockchain/dapps-web3" element={<BlockchainAdvancedSolidity />} />
            {/* BLOCKCHAIN TECHNOLOGY - MODULE 9: SMART CONTRACT DEVELOPMENT & ARCHITECTURE */}
            <Route path="/learning/blockchain/architecture" element={<BlockchainArchitecture />} />
            <Route path="/learning/blockchain/contract-architecture" element={<BlockchainArchitecture />} />
            <Route path="/learning/blockchain/module-9" element={<BlockchainArchitecture />} />
            <Route path="/learning/blockchain/enterprise-hyperledger" element={<BlockchainArchitecture />} />
            <Route path="/learn/blockchain/architecture" element={<BlockchainArchitecture />} />
            <Route path="/learn/blockchain/contract-architecture" element={<BlockchainArchitecture />} />

            {/* Blockchain Module 10: Smart Contract Testing with Foundry & Hardhat */}
            <Route path="/learning/blockchain/testing" element={<BlockchainTesting />} />
            <Route path="/learning/blockchain/smart-contract-testing" element={<BlockchainTesting />} />
            <Route path="/learning/blockchain/foundry-hardhat" element={<BlockchainTesting />} />
            <Route path="/learning/blockchain/module-10" element={<BlockchainTesting />} />
            <Route path="/learning/blockchain/scalability-l2" element={<BlockchainTesting />} />
            <Route path="/learn/blockchain/testing" element={<BlockchainTesting />} />
            <Route path="/learn/blockchain/smart-contract-testing" element={<BlockchainTesting />} />
            <Route path="/learn/blockchain/foundry-hardhat" element={<BlockchainTesting />} />

            {/* Blockchain Module 11: Wallets, Keys & Transaction Signing */}
            <Route path="/learning/blockchain/wallets-keys" element={<BlockchainWallets />} />
            <Route path="/learning/blockchain/wallets" element={<BlockchainWallets />} />
            <Route path="/learning/blockchain/transaction-signing" element={<BlockchainWallets />} />
            <Route path="/learning/blockchain/module-11" element={<BlockchainWallets />} />
            <Route path="/learning/blockchain/defi-protocols" element={<BlockchainWallets />} />
            <Route path="/learn/blockchain/wallets-keys" element={<BlockchainWallets />} />
            <Route path="/learn/blockchain/wallets" element={<BlockchainWallets />} />
            <Route path="/learn/blockchain/transaction-signing" element={<BlockchainWallets />} />

            {/* Blockchain Module 12: ERC Token Standards */}
            <Route path="/learning/blockchain/tokens" element={<BlockchainTokens />} />
            <Route path="/learning/blockchain/erc-token-standards" element={<BlockchainTokens />} />
            <Route path="/learning/blockchain/token-standards" element={<BlockchainTokens />} />
            <Route path="/learning/blockchain/erc20-erc721" element={<BlockchainTokens />} />
            <Route path="/learning/blockchain/module-12" element={<BlockchainTokens />} />
            <Route path="/learn/blockchain/tokens" element={<BlockchainTokens />} />
            <Route path="/learn/blockchain/erc-token-standards" element={<BlockchainTokens />} />
            <Route path="/learn/blockchain/token-standards" element={<BlockchainTokens />} />
            <Route path="/learn/blockchain/module-12" element={<BlockchainTokens />} />

            {/* Blockchain Module 13: Web3.js, Ethers.js & Viem */}
            <Route path="/learning/blockchain/web3-libraries" element={<BlockchainWeb3Libraries />} />
            <Route path="/learning/blockchain/ethers-viem" element={<BlockchainWeb3Libraries />} />
            <Route path="/learning/blockchain/web3js-ethers-viem" element={<BlockchainWeb3Libraries />} />
            <Route path="/learning/blockchain/module-13" element={<BlockchainWeb3Libraries />} />
            <Route path="/learn/blockchain/web3-libraries" element={<BlockchainWeb3Libraries />} />
            <Route path="/learn/blockchain/ethers-viem" element={<BlockchainWeb3Libraries />} />
            <Route path="/learn/blockchain/module-13" element={<BlockchainWeb3Libraries />} />

            {/* Blockchain Module 14: Full-Stack DApp Development */}
            <Route path="/learning/blockchain/dapp-development" element={<BlockchainDAppDevelopment />} />
            <Route path="/learning/blockchain/fullstack-dapp" element={<BlockchainDAppDevelopment />} />
            <Route path="/learning/blockchain/full-stack-dapp" element={<BlockchainDAppDevelopment />} />
            <Route path="/learning/blockchain/module-14" element={<BlockchainDAppDevelopment />} />
            <Route path="/learn/blockchain/dapp-development" element={<BlockchainDAppDevelopment />} />
            <Route path="/learn/blockchain/fullstack-dapp" element={<BlockchainDAppDevelopment />} />
            <Route path="/learn/blockchain/module-14" element={<BlockchainDAppDevelopment />} />

            {/* Blockchain Module 15: IPFS & Decentralized Storage */}
            <Route path="/learning/blockchain/ipfs-storage" element={<BlockchainStorageIPFS />} />
            <Route path="/learning/blockchain/decentralized-storage" element={<BlockchainStorageIPFS />} />
            <Route path="/learning/blockchain/ipfs" element={<BlockchainStorageIPFS />} />
            <Route path="/learning/blockchain/module-15" element={<BlockchainStorageIPFS />} />
            <Route path="/learn/blockchain/ipfs-storage" element={<BlockchainStorageIPFS />} />
            <Route path="/learn/blockchain/decentralized-storage" element={<BlockchainStorageIPFS />} />
            <Route path="/learn/blockchain/module-15" element={<BlockchainStorageIPFS />} />

            {/* Blockchain Module 16: Decentralized Finance (DeFi) Architecture */}
            <Route path="/learning/blockchain/defi-protocols" element={<BlockchainDeFiProtocols />} />
            <Route path="/learning/blockchain/defi" element={<BlockchainDeFiProtocols />} />
            <Route path="/learning/blockchain/decentralized-finance" element={<BlockchainDeFiProtocols />} />
            <Route path="/learning/blockchain/module-16" element={<BlockchainDeFiProtocols />} />
            <Route path="/learn/blockchain/defi-protocols" element={<BlockchainDeFiProtocols />} />
            <Route path="/learn/blockchain/defi" element={<BlockchainDeFiProtocols />} />
            <Route path="/learn/blockchain/module-16" element={<BlockchainDeFiProtocols />} />

            {/* Blockchain Module 17: Decentralized Exchanges & Lending Protocols */}
            <Route path="/learning/blockchain/dex-lending" element={<BlockchainDEXLending />} />
            <Route path="/learning/blockchain/dexes-and-lending" element={<BlockchainDEXLending />} />
            <Route path="/learning/blockchain/dex-protocols" element={<BlockchainDEXLending />} />
            <Route path="/learning/blockchain/module-17" element={<BlockchainDEXLending />} />
            <Route path="/learn/blockchain/dex-lending" element={<BlockchainDEXLending />} />
            <Route path="/learn/blockchain/dexes-and-lending" element={<BlockchainDEXLending />} />
            <Route path="/learn/blockchain/module-17" element={<BlockchainDEXLending />} />

            {/* Blockchain Module 18: Blockchain Security & Smart Contract Auditing */}
            <Route path="/learning/blockchain/security-vulnerabilities" element={<BlockchainSecurityAuditing />} />
            <Route path="/learning/blockchain/security-auditing" element={<BlockchainSecurityAuditing />} />
            <Route path="/learning/blockchain/smart-contract-security" element={<BlockchainSecurityAuditing />} />
            <Route path="/learning/blockchain/module-18" element={<BlockchainSecurityAuditing />} />
            <Route path="/learn/blockchain/security-vulnerabilities" element={<BlockchainSecurityAuditing />} />
            <Route path="/learn/blockchain/security-auditing" element={<BlockchainSecurityAuditing />} />
            <Route path="/learn/blockchain/module-18" element={<BlockchainSecurityAuditing />} />

            {/* Blockchain Module 19: Layer 2 & Blockchain Scaling */}
            <Route path="/learning/blockchain/layer-2-scaling" element={<BlockchainLayer2Scaling />} />
            <Route path="/learning/blockchain/layer2-scaling" element={<BlockchainLayer2Scaling />} />
            <Route path="/learning/blockchain/layer-2" element={<BlockchainLayer2Scaling />} />
            <Route path="/learning/blockchain/rollups" element={<BlockchainLayer2Scaling />} />
            <Route path="/learning/blockchain/module-19" element={<BlockchainLayer2Scaling />} />
            <Route path="/learn/blockchain/layer-2-scaling" element={<BlockchainLayer2Scaling />} />
            <Route path="/learn/blockchain/layer2-scaling" element={<BlockchainLayer2Scaling />} />
            <Route path="/learn/blockchain/layer-2" element={<BlockchainLayer2Scaling />} />
            <Route path="/learn/blockchain/module-19" element={<BlockchainLayer2Scaling />} />

            {/* Blockchain Module 20: Oracles & Chainlink */}
            <Route path="/learning/blockchain/oracles-chainlink" element={<BlockchainOraclesChainlink />} />
            <Route path="/learning/blockchain/oracles" element={<BlockchainOraclesChainlink />} />
            <Route path="/learning/blockchain/chainlink" element={<BlockchainOraclesChainlink />} />
            <Route path="/learning/blockchain/module-20" element={<BlockchainOraclesChainlink />} />
            <Route path="/learn/blockchain/oracles-chainlink" element={<BlockchainOraclesChainlink />} />
            <Route path="/learn/blockchain/oracles" element={<BlockchainOraclesChainlink />} />
            <Route path="/learn/blockchain/chainlink" element={<BlockchainOraclesChainlink />} />
            <Route path="/learn/blockchain/module-20" element={<BlockchainOraclesChainlink />} />

            {/* Blockchain Module 21: DAOs & Blockchain Governance */}
            <Route path="/learning/blockchain/daos-governance" element={<BlockchainDAOsGovernance />} />
            <Route path="/learning/blockchain/daos" element={<BlockchainDAOsGovernance />} />
            <Route path="/learning/blockchain/dao" element={<BlockchainDAOsGovernance />} />
            <Route path="/learning/blockchain/governance" element={<BlockchainDAOsGovernance />} />
            <Route path="/learning/blockchain/module-21" element={<BlockchainDAOsGovernance />} />
            <Route path="/learn/blockchain/daos-governance" element={<BlockchainDAOsGovernance />} />
            <Route path="/learn/blockchain/daos" element={<BlockchainDAOsGovernance />} />
            <Route path="/learn/blockchain/governance" element={<BlockchainDAOsGovernance />} />
            <Route path="/learn/blockchain/module-21" element={<BlockchainDAOsGovernance />} />

            {/* Blockchain Module 22: Hyperledger Fabric & Enterprise Blockchain */}
            <Route path="/learning/blockchain/hyperledger-fabric" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learning/blockchain/fabric" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learning/blockchain/hyperledger" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learning/blockchain/enterprise-blockchain" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learning/blockchain/module-22" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learn/blockchain/hyperledger-fabric" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learn/blockchain/fabric" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learn/blockchain/hyperledger" element={<BlockchainHyperledgerFabric />} />
            <Route path="/learn/blockchain/module-22" element={<BlockchainHyperledgerFabric />} />

            {/* Blockchain Module 23: Solana Development with Rust */}
            <Route path="/learning/blockchain/solana-rust" element={<BlockchainSolanaRust />} />
            <Route path="/learning/blockchain/solana" element={<BlockchainSolanaRust />} />
            <Route path="/learning/blockchain/solana-development" element={<BlockchainSolanaRust />} />
            <Route path="/learning/blockchain/anchor" element={<BlockchainSolanaRust />} />
            <Route path="/learning/blockchain/module-23" element={<BlockchainSolanaRust />} />
            <Route path="/learn/blockchain/solana-rust" element={<BlockchainSolanaRust />} />
            <Route path="/learn/blockchain/solana" element={<BlockchainSolanaRust />} />
            <Route path="/learn/blockchain/anchor" element={<BlockchainSolanaRust />} />
            <Route path="/learn/blockchain/module-23" element={<BlockchainSolanaRust />} />

            {/* Blockchain Module 24: Final Blockchain Capstone Project */}
            <Route path="/learning/blockchain/final-capstone" element={<BlockchainFinalCapstone />} />
            <Route path="/learning/blockchain/capstone" element={<BlockchainFinalCapstone />} />
            <Route path="/learning/blockchain/capstone-project" element={<BlockchainFinalCapstone />} />
            <Route path="/learning/blockchain/module-24" element={<BlockchainFinalCapstone />} />
            <Route path="/learn/blockchain/final-capstone" element={<BlockchainFinalCapstone />} />
            <Route path="/learn/blockchain/capstone" element={<BlockchainFinalCapstone />} />
            <Route path="/learn/blockchain/capstone-project" element={<BlockchainFinalCapstone />} />
            <Route path="/learn/blockchain/module-24" element={<BlockchainFinalCapstone />} />










                        {/* DATA ENGINEERING MASTER COURSE */}
            <Route path="/learning/data-engineering" element={<DataEngineeringIntro />} />
            <Route path="/learning/data-engineering/intro" element={<DataEngineeringIntro />} />
            <Route path="/learning/data-engineering/module-1" element={<DataEngineeringIntro />} />
            <Route path="/courses/data-engineering" element={<DataEngineeringIntro />} />
            <Route path="/learn/data-engineering" element={<DataEngineeringIntro />} />
            <Route path="/learn/data-engineering/intro" element={<DataEngineeringIntro />} />
            <Route path="/learning/data-engineering/python" element={<DataEngineeringPython />} />
            <Route path="/learning/data-engineering/module-2" element={<DataEngineeringPython />} />
            <Route path="/learn/data-engineering/python" element={<DataEngineeringPython />} />
            <Route path="/learning/data-engineering/sql" element={<DataEngineeringSql />} />
            <Route path="/learning/data-engineering/sql-databases" element={<DataEngineeringSql />} />
            <Route path="/learning/data-engineering/module-3" element={<DataEngineeringSql />} />
            <Route path="/learn/data-engineering/sql" element={<DataEngineeringSql />} />
            <Route path="/learning/data-engineering/data-modeling" element={<DataEngineeringModeling />} />
            <Route path="/learning/data-engineering/modeling" element={<DataEngineeringModeling />} />
            <Route path="/learning/data-engineering/module-4" element={<DataEngineeringModeling />} />
            <Route path="/learn/data-engineering/data-modeling" element={<DataEngineeringModeling />} />
            <Route path="/learning/data-engineering/internals" element={<DataEngineeringInternals />} />
            <Route path="/learning/data-engineering/database-internals" element={<DataEngineeringInternals />} />
            <Route path="/learning/data-engineering/module-5" element={<DataEngineeringInternals />} />
            <Route path="/learn/data-engineering/internals" element={<DataEngineeringInternals />} />
            <Route path="/learning/data-engineering/data-formats" element={<DataEngineeringFormats />} />
            <Route path="/learning/data-engineering/formats" element={<DataEngineeringFormats />} />
            <Route path="/learning/data-engineering/module-6" element={<DataEngineeringFormats />} />
            <Route path="/learn/data-engineering/data-formats" element={<DataEngineeringFormats />} />
            <Route path="/learning/data-engineering/data-warehousing" element={<DataEngineeringWarehousing />} />
            <Route path="/learning/data-engineering/warehousing" element={<DataEngineeringWarehousing />} />
            <Route path="/learning/data-engineering/module-7" element={<DataEngineeringWarehousing />} />
            <Route path="/learn/data-engineering/data-warehousing" element={<DataEngineeringWarehousing />} />
            <Route path="/learning/data-engineering/lakehouse" element={<DataEngineeringLakehouse />} />
            <Route path="/learning/data-engineering/data-lakes" element={<DataEngineeringLakehouse />} />
            <Route path="/learning/data-engineering/module-8" element={<DataEngineeringLakehouse />} />
            <Route path="/learn/data-engineering/lakehouse" element={<DataEngineeringLakehouse />} />
            <Route path="/learning/data-engineering/ingestion-cdc" element={<DataEngineeringIngestion />} />
            <Route path="/learning/data-engineering/ingestion" element={<DataEngineeringIngestion />} />
            <Route path="/learning/data-engineering/cdc" element={<DataEngineeringIngestion />} />
            <Route path="/learning/data-engineering/module-9" element={<DataEngineeringIngestion />} />
            <Route path="/learn/data-engineering/ingestion-cdc" element={<DataEngineeringIngestion />} />
            <Route path="/learning/data-engineering/etl-batch" element={<DataEngineeringEtlBatch />} />
            <Route path="/learning/data-engineering/etl" element={<DataEngineeringEtlBatch />} />
            <Route path="/learning/data-engineering/elt" element={<DataEngineeringEtlBatch />} />
            <Route path="/learning/data-engineering/batch" element={<DataEngineeringEtlBatch />} />
            <Route path="/learning/data-engineering/module-10" element={<DataEngineeringEtlBatch />} />
            <Route path="/learn/data-engineering/etl-batch" element={<DataEngineeringEtlBatch />} />
            <Route path="/learning/data-engineering/spark-processing" element={<DataEngineeringSpark />} />
            <Route path="/learning/data-engineering/airflow-orchestration" element={<DataEngineeringAirflow />} />
            <Route path="/learning/data-engineering/analytics-engineering-dbt" element={<DataEngineeringDbt />} />
            <Route path="/learning/data-engineering/dbt" element={<DataEngineeringDbt />} />
            <Route path="/learning/data-engineering/analytics-engineering" element={<DataEngineeringDbt />} />
            <Route path="/learning/data-engineering/module-13" element={<DataEngineeringDbt />} />
            <Route path="/learn/data-engineering/analytics-engineering-dbt" element={<DataEngineeringDbt />} />
            <Route path="/learning/data-engineering/data-quality-lineage" element={<DataEngineeringQuality />} />
            <Route path="/learning/data-engineering/data-quality" element={<DataEngineeringQuality />} />
            <Route path="/learning/data-engineering/quality" element={<DataEngineeringQuality />} />
            <Route path="/learning/data-engineering/metadata-lineage" element={<DataEngineeringQuality />} />
            <Route path="/learning/data-engineering/module-14" element={<DataEngineeringQuality />} />
            <Route path="/learn/data-engineering/data-quality-lineage" element={<DataEngineeringQuality />} />
            <Route path="/learning/data-engineering/distributed-systems" element={<DataEngineeringDistributed />} />
            <Route path="/learning/data-engineering/distributed" element={<DataEngineeringDistributed />} />
            <Route path="/learning/data-engineering/systems" element={<DataEngineeringDistributed />} />
            <Route path="/learning/data-engineering/module-15" element={<DataEngineeringDistributed />} />
            <Route path="/learn/data-engineering/distributed-systems" element={<DataEngineeringDistributed />} />
            <Route path="/learning/data-engineering/kafka-event-driven" element={<DataEngineeringKafka />} />
            <Route path="/learning/data-engineering/kafka" element={<DataEngineeringKafka />} />
            <Route path="/learning/data-engineering/event-driven" element={<DataEngineeringKafka />} />
            <Route path="/learning/data-engineering/streaming" element={<DataEngineeringKafka />} />
            <Route path="/learning/data-engineering/module-16" element={<DataEngineeringKafka />} />
            <Route path="/learn/data-engineering/kafka-event-driven" element={<DataEngineeringKafka />} />
            <Route path="/learning/data-engineering/stream-processing" element={<DataEngineeringStreamProcessing />} />
            <Route path="/learning/data-engineering/streaming-analytics" element={<DataEngineeringStreamProcessing />} />
            <Route path="/learning/data-engineering/flink" element={<DataEngineeringStreamProcessing />} />
            <Route path="/learning/data-engineering/module-17" element={<DataEngineeringStreamProcessing />} />
            <Route path="/learn/data-engineering/stream-processing" element={<DataEngineeringStreamProcessing />} />
            <Route path="/learning/data-engineering/cloud-data-engineering" element={<DataEngineeringCloud />} />
            <Route path="/learning/data-engineering/cloud" element={<DataEngineeringCloud />} />
            <Route path="/learning/data-engineering/aws" element={<DataEngineeringCloud />} />
            <Route path="/learning/data-engineering/cloud-platforms" element={<DataEngineeringCloud />} />
            <Route path="/learning/data-engineering/module-18" element={<DataEngineeringCloud />} />
            <Route path="/learn/data-engineering/cloud-data-engineering" element={<DataEngineeringCloud />} />
            <Route path="/learning/data-engineering/dataops-cicd" element={<DataEngineeringDataOps />} />
            <Route path="/learning/data-engineering/dataops" element={<DataEngineeringDataOps />} />
            <Route path="/learning/data-engineering/docker" element={<DataEngineeringDataOps />} />
            <Route path="/learning/data-engineering/terraform" element={<DataEngineeringDataOps />} />
            <Route path="/learning/data-engineering/module-19" element={<DataEngineeringDataOps />} />
            <Route path="/learn/data-engineering/dataops-cicd" element={<DataEngineeringDataOps />} />
            <Route path="/learning/data-engineering/data-security-governance" element={<DataEngineeringSecurity />} />
            <Route path="/learning/data-engineering/security" element={<DataEngineeringSecurity />} />
            <Route path="/learning/data-engineering/governance" element={<DataEngineeringSecurity />} />
            <Route path="/learning/data-engineering/privacy" element={<DataEngineeringSecurity />} />
            <Route path="/learning/data-engineering/data-privacy" element={<DataEngineeringSecurity />} />
            <Route path="/learning/data-engineering/module-20" element={<DataEngineeringSecurity />} />
            <Route path="/learn/data-engineering/data-security-governance" element={<DataEngineeringSecurity />} />
            <Route path="/learning/data-engineering/data-reliability-observability" element={<DataEngineeringReliability />} />
            <Route path="/learning/data-engineering/observability" element={<DataEngineeringReliability />} />
            <Route path="/learning/data-engineering/reliability" element={<DataEngineeringReliability />} />
            <Route path="/learning/data-engineering/performance-optimization" element={<DataEngineeringReliability />} />
            <Route path="/learning/data-engineering/module-21" element={<DataEngineeringReliability />} />
            <Route path="/learn/data-engineering/data-reliability-observability" element={<DataEngineeringReliability />} />
            <Route path="/learning/data-engineering/data-products-ai-serving" element={<DataEngineeringDataProducts />} />
            <Route path="/learning/data-engineering/data-products" element={<DataEngineeringDataProducts />} />
            <Route path="/learning/data-engineering/ai-data-engineering" element={<DataEngineeringDataProducts />} />
            <Route path="/learning/data-engineering/data-mesh" element={<DataEngineeringDataProducts />} />
            <Route path="/learning/data-engineering/module-22" element={<DataEngineeringDataProducts />} />
            <Route path="/learn/data-engineering/data-products-ai-serving" element={<DataEngineeringDataProducts />} />
            <Route path="/learning/data-engineering/system-design-capstone" element={<DataEngineeringSystemDesign />} />
            <Route path="/learning/data-engineering/system-design" element={<DataEngineeringSystemDesign />} />
            <Route path="/learning/data-engineering/capstone" element={<DataEngineeringSystemDesign />} />
            <Route path="/learning/data-engineering/final-capstone" element={<DataEngineeringSystemDesign />} />
            <Route path="/learning/data-engineering/module-23" element={<DataEngineeringSystemDesign />} />
            <Route path="/learn/data-engineering/system-design-capstone" element={<DataEngineeringSystemDesign />} />
            <Route path="/learning/data-engineering/airflow" element={<DataEngineeringAirflow />} />
            <Route path="/learning/data-engineering/orchestration" element={<DataEngineeringAirflow />} />
            <Route path="/learning/data-engineering/dagster" element={<DataEngineeringAirflow />} />
            <Route path="/learning/data-engineering/module-12" element={<DataEngineeringAirflow />} />
            <Route path="/learn/data-engineering/airflow-orchestration" element={<DataEngineeringAirflow />} />
            <Route path="/learning/data-engineering/spark" element={<DataEngineeringSpark />} />
            <Route path="/learning/data-engineering/pyspark" element={<DataEngineeringSpark />} />
            <Route path="/learning/data-engineering/module-11" element={<DataEngineeringSpark />} />
            <Route path="/learn/data-engineering/spark-processing" element={<DataEngineeringSpark />} />

            {/* MACHINE LEARNING ROUTES */}
            <Route path="/learning/machine-learning" element={<MachineLearningIntro />} />
            <Route path="/learning/machine-learning/intro" element={<MachineLearningIntro />} />
            <Route path="/learning/machine-learning/module-1" element={<MachineLearningIntro />} />
            <Route path="/learning/machine-learning/environment-workflow" element={<MachineLearningIntro />} />
            <Route path="/learning/machine-learning/numpy" element={<MachineLearningNumpy />} />
            <Route path="/learning/machine-learning/module-2" element={<MachineLearningNumpy />} />
            <Route path="/learning/machine-learning/numerical-computing" element={<MachineLearningNumpy />} />
            <Route path="/learning/ml/numpy" element={<MachineLearningNumpy />} />
            <Route path="/learning/ml/module-2" element={<MachineLearningNumpy />} />
            <Route path="/courses/machine-learning/numpy" element={<MachineLearningNumpy />} />
            <Route path="/learning/machine-learning/pandas" element={<MachineLearningPandas />} />
            <Route path="/learning/machine-learning/module-3" element={<MachineLearningPandas />} />
            <Route path="/learning/machine-learning/data-analysis" element={<MachineLearningPandas />} />
            <Route path="/learning/ml/pandas" element={<MachineLearningPandas />} />
            <Route path="/learning/ml/module-3" element={<MachineLearningPandas />} />
            <Route path="/courses/machine-learning/pandas" element={<MachineLearningPandas />} />
            <Route path="/learning/machine-learning/eda" element={<MachineLearningEda />} />
            <Route path="/learning/machine-learning/visualization" element={<MachineLearningEda />} />
            <Route path="/learning/machine-learning/module-4" element={<MachineLearningEda />} />
            <Route path="/learning/ml/eda" element={<MachineLearningEda />} />
            <Route path="/learning/ml/module-4" element={<MachineLearningEda />} />
            <Route path="/courses/machine-learning/eda" element={<MachineLearningEda />} />
            <Route path="/learning/machine-learning/regression" element={<MachineLearningRegression />} />
            <Route path="/learning/machine-learning/linear-models" element={<MachineLearningRegression />} />
            <Route path="/learning/machine-learning/module-5" element={<MachineLearningRegression />} />
            <Route path="/learning/ml/regression" element={<MachineLearningRegression />} />
            <Route path="/learning/ml/module-5" element={<MachineLearningRegression />} />
            <Route path="/courses/machine-learning/regression" element={<MachineLearningRegression />} />
            <Route path="/learning/machine-learning/advanced-regression" element={<MachineLearningAdvancedRegression />} />
            <Route path="/learning/machine-learning/regularization" element={<MachineLearningAdvancedRegression />} />
            <Route path="/learning/machine-learning/module-6" element={<MachineLearningAdvancedRegression />} />
            <Route path="/learning/ml/advanced-regression" element={<MachineLearningAdvancedRegression />} />
            <Route path="/learning/ml/module-6" element={<MachineLearningAdvancedRegression />} />
            <Route path="/courses/machine-learning/advanced-regression" element={<MachineLearningAdvancedRegression />} />
            <Route path="/learning/machine-learning/classification" element={<MachineLearningClassification />} />
            <Route path="/learning/machine-learning/logistic-regression" element={<MachineLearningClassification />} />
            <Route path="/learning/machine-learning/module-7" element={<MachineLearningClassification />} />
            <Route path="/learning/ml/classification" element={<MachineLearningClassification />} />
            <Route path="/learning/ml/module-7" element={<MachineLearningClassification />} />
            <Route path="/courses/machine-learning/classification" element={<MachineLearningClassification />} />
            <Route path="/learning/machine-learning/decision-trees" element={<MachineLearningDecisionTrees />} />
            <Route path="/learning/machine-learning/trees" element={<MachineLearningDecisionTrees />} />
            <Route path="/learning/machine-learning/module-8" element={<MachineLearningDecisionTrees />} />
            <Route path="/learning/ml/decision-trees" element={<MachineLearningDecisionTrees />} />
            <Route path="/learning/ml/module-8" element={<MachineLearningDecisionTrees />} />
            <Route path="/courses/machine-learning/decision-trees" element={<MachineLearningDecisionTrees />} />
            <Route path="/learning/machine-learning/ensemble-learning" element={<MachineLearningEnsemble />} />
            <Route path="/learning/machine-learning/boosting" element={<MachineLearningEnsemble />} />
            <Route path="/learning/machine-learning/module-9" element={<MachineLearningEnsemble />} />
            <Route path="/learning/ml/ensemble-learning" element={<MachineLearningEnsemble />} />
            <Route path="/learning/ml/module-9" element={<MachineLearningEnsemble />} />
            <Route path="/courses/machine-learning/ensemble-learning" element={<MachineLearningEnsemble />} />
            <Route path="/learning/machine-learning/svm" element={<MachineLearningSVM />} />
            <Route path="/learning/machine-learning/support-vector-machines" element={<MachineLearningSVM />} />
            <Route path="/learning/machine-learning/module-10" element={<MachineLearningSVM />} />
            <Route path="/learning/ml/svm" element={<MachineLearningSVM />} />
            <Route path="/learning/ml/module-10" element={<MachineLearningSVM />} />
            <Route path="/courses/machine-learning/svm" element={<MachineLearningSVM />} />
            <Route path="/learning/machine-learning/knn-naive-bayes" element={<MachineLearningKNNNaiveBayes />} />
            <Route path="/learning/machine-learning/knn" element={<MachineLearningKNNNaiveBayes />} />
            <Route path="/learning/machine-learning/naive-bayes" element={<MachineLearningKNNNaiveBayes />} />
            <Route path="/learning/machine-learning/module-11" element={<MachineLearningKNNNaiveBayes />} />
            <Route path="/learning/ml/knn-naive-bayes" element={<MachineLearningKNNNaiveBayes />} />
            <Route path="/learning/ml/module-11" element={<MachineLearningKNNNaiveBayes />} />
            <Route path="/courses/machine-learning/knn-naive-bayes" element={<MachineLearningKNNNaiveBayes />} />
            <Route path="/learning/machine-learning/model-evaluation" element={<MachineLearningModelEvaluation />} />
            <Route path="/learning/machine-learning/cross-validation" element={<MachineLearningModelEvaluation />} />
            <Route path="/learning/machine-learning/module-12" element={<MachineLearningModelEvaluation />} />
            <Route path="/learning/ml/model-evaluation" element={<MachineLearningModelEvaluation />} />
            <Route path="/learning/ml/module-12" element={<MachineLearningModelEvaluation />} />
            <Route path="/courses/machine-learning/model-evaluation" element={<MachineLearningModelEvaluation />} />
            <Route path="/learning/machine-learning/feature-engineering" element={<MachineLearningFeatureEngineering />} />
            <Route path="/learning/machine-learning/preprocessing" element={<MachineLearningFeatureEngineering />} />
            <Route path="/learning/machine-learning/module-13" element={<MachineLearningFeatureEngineering />} />
            <Route path="/learning/ml/feature-engineering" element={<MachineLearningFeatureEngineering />} />
            <Route path="/learning/ml/module-13" element={<MachineLearningFeatureEngineering />} />
            <Route path="/courses/machine-learning/feature-engineering" element={<MachineLearningFeatureEngineering />} />
            <Route path="/learning/machine-learning/ml-pipelines" element={<MachineLearningPipelines />} />
            <Route path="/learning/machine-learning/pipelines" element={<MachineLearningPipelines />} />
            <Route path="/learning/machine-learning/module-14" element={<MachineLearningPipelines />} />
            <Route path="/learning/ml/ml-pipelines" element={<MachineLearningPipelines />} />
            <Route path="/learning/ml/module-14" element={<MachineLearningPipelines />} />
            <Route path="/courses/machine-learning/ml-pipelines" element={<MachineLearningPipelines />} />
            <Route path="/learning/machine-learning/unsupervised-clustering" element={<MachineLearningClustering />} />
            <Route path="/learning/machine-learning/clustering" element={<MachineLearningClustering />} />
            <Route path="/learning/machine-learning/module-15" element={<MachineLearningClustering />} />
            <Route path="/learning/ml/unsupervised-clustering" element={<MachineLearningClustering />} />
            <Route path="/learning/ml/clustering" element={<MachineLearningClustering />} />
            <Route path="/learning/ml/module-15" element={<MachineLearningClustering />} />
            <Route path="/courses/machine-learning/unsupervised-clustering" element={<MachineLearningClustering />} />
            <Route path="/courses/machine-learning/clustering" element={<MachineLearningClustering />} />
            <Route path="/learning/machine-learning/dimensionality-reduction" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/learning/machine-learning/pca" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/learning/machine-learning/module-16" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/learning/ml/dimensionality-reduction" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/learning/ml/pca" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/learning/ml/module-16" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/courses/machine-learning/dimensionality-reduction" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/courses/machine-learning/pca" element={<MachineLearningDimensionalityReduction />} />
            <Route path="/learning/machine-learning/anomaly-detection" element={<MachineLearningAnomalyDetection />} />
            <Route path="/learning/machine-learning/imbalanced-learning" element={<MachineLearningAnomalyDetection />} />
            <Route path="/learning/machine-learning/module-17" element={<MachineLearningAnomalyDetection />} />
            <Route path="/learning/ml/anomaly-detection" element={<MachineLearningAnomalyDetection />} />
            <Route path="/learning/ml/imbalanced-learning" element={<MachineLearningAnomalyDetection />} />
            <Route path="/learning/ml/module-17" element={<MachineLearningAnomalyDetection />} />
            <Route path="/courses/machine-learning/anomaly-detection" element={<MachineLearningAnomalyDetection />} />
            <Route path="/courses/machine-learning/imbalanced-learning" element={<MachineLearningAnomalyDetection />} />
            <Route path="/learning/machine-learning/recommendation-systems" element={<MachineLearningRecommendationSystems />} />
            <Route path="/learning/machine-learning/recommenders" element={<MachineLearningRecommendationSystems />} />
            <Route path="/learning/machine-learning/recommender-systems" element={<MachineLearningRecommendationSystems />} />
            <Route path="/learning/machine-learning/module-18" element={<MachineLearningRecommendationSystems />} />
            <Route path="/learning/ml/recommendation-systems" element={<MachineLearningRecommendationSystems />} />
            <Route path="/learning/ml/recommenders" element={<MachineLearningRecommendationSystems />} />
            <Route path="/learning/ml/module-18" element={<MachineLearningRecommendationSystems />} />
            <Route path="/courses/machine-learning/recommendation-systems" element={<MachineLearningRecommendationSystems />} />
            <Route path="/courses/machine-learning/recommenders" element={<MachineLearningRecommendationSystems />} />
            <Route path="/learning/machine-learning/time-series-forecasting" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/machine-learning/time-series" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/machine-learning/forecasting" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/machine-learning/module-19" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/ml/time-series-forecasting" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/ml/time-series" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/ml/forecasting" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/ml/module-19" element={<MachineLearningTimeSeries />} />
            <Route path="/courses/machine-learning/time-series-forecasting" element={<MachineLearningTimeSeries />} />
            <Route path="/courses/machine-learning/time-series" element={<MachineLearningTimeSeries />} />
            <Route path="/learning/machine-learning/probabilistic-machine-learning" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/machine-learning/bayesian-methods" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/machine-learning/probabilistic-ml" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/machine-learning/bayesian-ml" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/machine-learning/module-20" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/ml/probabilistic-machine-learning" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/ml/bayesian-methods" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/ml/probabilistic-ml" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/ml/module-20" element={<MachineLearningProbabilisticML />} />
            <Route path="/courses/machine-learning/probabilistic-machine-learning" element={<MachineLearningProbabilisticML />} />
            <Route path="/courses/machine-learning/bayesian-methods" element={<MachineLearningProbabilisticML />} />
            <Route path="/learning/machine-learning/advanced-statistical-learning" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/machine-learning/statistical-learning" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/machine-learning/ml-research" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/machine-learning/module-21" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/ml/advanced-statistical-learning" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/ml/statistical-learning" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/ml/ml-research" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/ml/module-21" element={<MachineLearningStatisticalLearning />} />
            <Route path="/courses/machine-learning/advanced-statistical-learning" element={<MachineLearningStatisticalLearning />} />
            <Route path="/courses/machine-learning/statistical-learning" element={<MachineLearningStatisticalLearning />} />
            <Route path="/learning/machine-learning/hyperparameter-optimization-xai" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/machine-learning/hyperparameter-optimization" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/machine-learning/explainable-ai" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/machine-learning/xai" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/machine-learning/model-calibration" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/machine-learning/module-22" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/ml/hyperparameter-optimization-xai" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/ml/explainable-ai" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/ml/module-22" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/courses/machine-learning/hyperparameter-optimization-xai" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/courses/machine-learning/explainable-ai" element={<MachineLearningHyperparameterXAI />} />
            <Route path="/learning/machine-learning/real-world-ml-case-studies" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/machine-learning/ml-engineering" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/machine-learning/case-studies" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/machine-learning/module-23" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/ml/real-world-ml-case-studies" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/ml/ml-engineering" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/ml/case-studies" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/ml/module-23" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/courses/machine-learning/real-world-ml-case-studies" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/courses/machine-learning/case-studies" element={<MachineLearningRealWorldCaseStudies />} />
            <Route path="/learning/machine-learning/final-capstone" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/machine-learning/capstone" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/machine-learning/interview-mastery" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/machine-learning/ml-capstone-interview-mastery" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/machine-learning/module-24" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/ml/final-capstone" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/ml/capstone" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/ml/interview-mastery" element={<MachineLearningFinalCapstone />} />
            <Route path="/learning/ml/module-24" element={<MachineLearningFinalCapstone />} />
            <Route path="/courses/machine-learning/final-capstone" element={<MachineLearningFinalCapstone />} />
            <Route path="/courses/machine-learning/capstone" element={<MachineLearningFinalCapstone />} />
            <Route path="/courses/machine-learning/interview-mastery" element={<MachineLearningFinalCapstone />} />
            <Route path="/courses/machine-learning" element={<MachineLearningIntro />} />
            <Route path="/learn/machine-learning" element={<MachineLearningIntro />} />
            <Route path="/learning/ml" element={<MachineLearningIntro />} />
            <Route path="/learning/ml/module-1" element={<MachineLearningIntro />} />
            <Route path="/courses/ml" element={<MachineLearningIntro />} />

            {/* BACKEND ENGINEERING ROUTES */}
            <Route path="/learning/backend-engineering" element={<BackendFoundations />} />
            <Route path="/learning/backend-engineering/intro" element={<BackendFoundations />} />
            <Route path="/learning/backend-engineering/module-1" element={<BackendFoundations />} />
            <Route path="/learning/backend-engineering/foundations" element={<BackendFoundations />} />
            <Route path="/courses/backend-engineering" element={<BackendFoundations />} />
            <Route path="/learn/backend-engineering" element={<BackendFoundations />} />
            <Route path="/learning/backend" element={<BackendFoundations />} />
            <Route path="/learning/backend/module-1" element={<BackendFoundations />} />
            <Route path="/learning/backend/foundations" element={<BackendFoundations />} />
            <Route path="/courses/backend" element={<BackendFoundations />} />
            <Route path="/learning/backend-engineering/http-api-design" element={<BackendHttpApiDesign />} />
            <Route path="/learning/backend-engineering/module-2" element={<BackendHttpApiDesign />} />
            <Route path="/courses/backend-engineering/http-api-design" element={<BackendHttpApiDesign />} />
            <Route path="/learning/backend/http-api-design" element={<BackendHttpApiDesign />} />
            <Route path="/learning/backend/module-2" element={<BackendHttpApiDesign />} />
            <Route path="/learning/backend-engineering/spring-boot" element={<BackendSpringBoot />} />
            <Route path="/learning/backend-engineering/module-3" element={<BackendSpringBoot />} />
            <Route path="/courses/backend-engineering/spring-boot" element={<BackendSpringBoot />} />
            <Route path="/learning/backend/spring-boot" element={<BackendSpringBoot />} />
            <Route path="/learning/backend/module-3" element={<BackendSpringBoot />} />
            <Route path="/learning/backend-engineering/database-persistence" element={<BackendDatabasePersistence />} />
            <Route path="/learning/backend-engineering/module-4" element={<BackendDatabasePersistence />} />
            <Route path="/courses/backend-engineering/database-persistence" element={<BackendDatabasePersistence />} />
            <Route path="/learning/backend/database-persistence" element={<BackendDatabasePersistence />} />
            <Route path="/learning/backend/module-4" element={<BackendDatabasePersistence />} />
            <Route path="/learning/backend-engineering/auth-security" element={<BackendAuthSecurity />} />
            <Route path="/learning/backend-engineering/module-5" element={<BackendAuthSecurity />} />
            <Route path="/courses/backend-engineering/auth-security" element={<BackendAuthSecurity />} />
            <Route path="/learning/backend/auth-security" element={<BackendAuthSecurity />} />
            <Route path="/learning/backend/module-5" element={<BackendAuthSecurity />} />
            <Route path="/learning/backend-engineering/validation-reliability" element={<BackendValidationReliability />} />
            <Route path="/learning/backend-engineering/module-6" element={<BackendValidationReliability />} />
            <Route path="/courses/backend-engineering/validation-reliability" element={<BackendValidationReliability />} />
            <Route path="/learning/backend/validation-reliability" element={<BackendValidationReliability />} />
            <Route path="/learning/backend/module-6" element={<BackendValidationReliability />} />
            <Route path="/learning/backend-engineering/caching-async-messaging" element={<BackendCachingAsync />} />
            <Route path="/learning/backend-engineering/module-7" element={<BackendCachingAsync />} />
            <Route path="/courses/backend-engineering/caching-async-messaging" element={<BackendCachingAsync />} />
            <Route path="/learning/backend/caching-async-messaging" element={<BackendCachingAsync />} />
            <Route path="/learning/backend/module-7" element={<BackendCachingAsync />} />
            <Route path="/learning/backend-engineering/testing-quality" element={<BackendTestingQuality />} />
            <Route path="/learning/backend-engineering/module-8" element={<BackendTestingQuality />} />
            <Route path="/courses/backend-engineering/testing-quality" element={<BackendTestingQuality />} />
            <Route path="/learning/backend/testing-quality" element={<BackendTestingQuality />} />
            <Route path="/learning/backend/module-8" element={<BackendTestingQuality />} />
            <Route path="/learning/backend-engineering/api-security" element={<BackendApiSecurity />} />
            <Route path="/learning/backend-engineering/module-9" element={<BackendApiSecurity />} />
            <Route path="/courses/backend-engineering/api-security" element={<BackendApiSecurity />} />
            <Route path="/learning/backend/api-security" element={<BackendApiSecurity />} />
            <Route path="/learning/backend/module-9" element={<BackendApiSecurity />} />
            <Route path="/learning/backend-engineering/production-observability" element={<BackendProductionObservability />} />
            <Route path="/learning/backend-engineering/module-10" element={<BackendProductionObservability />} />
            <Route path="/courses/backend-engineering/production-observability" element={<BackendProductionObservability />} />
            <Route path="/learning/backend/production-observability" element={<BackendProductionObservability />} />
            <Route path="/learning/backend/module-10" element={<BackendProductionObservability />} />
            <Route path="/learning/backend-engineering/capstone-project" element={<BackendCapstone />} />
            <Route path="/learning/backend-engineering/capstone" element={<BackendCapstone />} />
            <Route path="/learning/backend-engineering/module-11" element={<BackendCapstone />} />
            <Route path="/courses/backend-engineering/capstone-project" element={<BackendCapstone />} />
            <Route path="/learning/backend/capstone-project" element={<BackendCapstone />} />
            <Route path="/learning/backend/module-11" element={<BackendCapstone />} />

            {/* FRONTEND ENGINEERING ROUTES */}
            <Route path="/learning/frontend-engineering" element={<FrontendWebArchitecture />} />
            <Route path="/learning/frontend-engineering/web-architecture-foundations" element={<FrontendWebArchitecture />} />
            <Route path="/learning/frontend-engineering/module-1" element={<FrontendWebArchitecture />} />
            <Route path="/courses/frontend-engineering" element={<FrontendWebArchitecture />} />
            <Route path="/learning/frontend" element={<FrontendWebArchitecture />} />
            <Route path="/learning/frontend/module-1" element={<FrontendWebArchitecture />} />
            <Route path="/learning/frontend-engineering/semantic-html" element={<FrontendSemanticHtml />} />
            <Route path="/learning/frontend-engineering/module-2" element={<FrontendSemanticHtml />} />
            <Route path="/courses/frontend-engineering/semantic-html" element={<FrontendSemanticHtml />} />
            <Route path="/learning/frontend/semantic-html" element={<FrontendSemanticHtml />} />
            <Route path="/learning/frontend/module-2" element={<FrontendSemanticHtml />} />
            <Route path="/learning/frontend-engineering/css-engineering-layout" element={<FrontendCssEngineering />} />
            <Route path="/learning/frontend-engineering/module-3" element={<FrontendCssEngineering />} />
            <Route path="/courses/frontend-engineering/css-engineering-layout" element={<FrontendCssEngineering />} />
            <Route path="/learning/frontend/css-engineering-layout" element={<FrontendCssEngineering />} />
            <Route path="/learning/frontend/module-3" element={<FrontendCssEngineering />} />
            <Route path="/learning/frontend-engineering/responsive-accessibility-ui" element={<FrontendResponsiveUi />} />
            <Route path="/learning/frontend-engineering/module-4" element={<FrontendResponsiveUi />} />
            <Route path="/courses/frontend-engineering/responsive-accessibility-ui" element={<FrontendResponsiveUi />} />
            <Route path="/learning/frontend/responsive-accessibility-ui" element={<FrontendResponsiveUi />} />
            <Route path="/learning/frontend/module-4" element={<FrontendResponsiveUi />} />
            <Route path="/learning/frontend-engineering/modern-javascript" element={<FrontendModernJs />} />
            <Route path="/learning/frontend-engineering/module-5" element={<FrontendModernJs />} />
            <Route path="/courses/frontend-engineering/modern-javascript" element={<FrontendModernJs />} />
            <Route path="/learning/frontend/modern-javascript" element={<FrontendModernJs />} />
            <Route path="/learning/frontend/module-5" element={<FrontendModernJs />} />
            <Route path="/learning/frontend-engineering/browser-apis-async" element={<FrontendBrowserAsync />} />
            <Route path="/learning/frontend-engineering/module-6" element={<FrontendBrowserAsync />} />
            <Route path="/courses/frontend-engineering/browser-apis-async" element={<FrontendBrowserAsync />} />
            <Route path="/learning/frontend/browser-apis-async" element={<FrontendBrowserAsync />} />
            <Route path="/learning/frontend/module-6" element={<FrontendBrowserAsync />} />
            <Route path="/learning/frontend-engineering/typescript-scalable-frontend" element={<FrontendTypeScript />} />
            <Route path="/learning/frontend-engineering/module-7" element={<FrontendTypeScript />} />
            <Route path="/courses/frontend-engineering/typescript-scalable-frontend" element={<FrontendTypeScript />} />
            <Route path="/learning/frontend/typescript-scalable-frontend" element={<FrontendTypeScript />} />
            <Route path="/learning/frontend/module-7" element={<FrontendTypeScript />} />
            <Route path="/learning/frontend-engineering/react-fundamentals" element={<FrontendReactFundamentals />} />
            <Route path="/learning/frontend-engineering/module-8" element={<FrontendReactFundamentals />} />
            <Route path="/courses/frontend-engineering/react-fundamentals" element={<FrontendReactFundamentals />} />
            <Route path="/learning/frontend/react-fundamentals" element={<FrontendReactFundamentals />} />
            <Route path="/learning/frontend/module-8" element={<FrontendReactFundamentals />} />
            <Route path="/learning/frontend-engineering/advanced-react" element={<FrontendAdvancedReact />} />
            <Route path="/learning/frontend-engineering/module-9" element={<FrontendAdvancedReact />} />
            <Route path="/courses/frontend-engineering/advanced-react" element={<FrontendAdvancedReact />} />
            <Route path="/learning/frontend/advanced-react" element={<FrontendAdvancedReact />} />
            <Route path="/learning/frontend/module-9" element={<FrontendAdvancedReact />} />
            <Route path="/learning/frontend-engineering/frontend-data-engineering" element={<FrontendDataEngineering />} />
            <Route path="/learning/frontend-engineering/module-10" element={<FrontendDataEngineering />} />
            <Route path="/courses/frontend-engineering/frontend-data-engineering" element={<FrontendDataEngineering />} />
            <Route path="/learning/frontend/frontend-data-engineering" element={<FrontendDataEngineering />} />
            <Route path="/learning/frontend/module-10" element={<FrontendDataEngineering />} />
            <Route path="/learning/frontend-engineering/nextjs-architecture" element={<FrontendNextjsArchitecture />} />
            <Route path="/learning/frontend-engineering/module-11" element={<FrontendNextjsArchitecture />} />
            <Route path="/courses/frontend-engineering/nextjs-architecture" element={<FrontendNextjsArchitecture />} />
            <Route path="/learning/frontend/nextjs-architecture" element={<FrontendNextjsArchitecture />} />
            <Route path="/learning/frontend/module-11" element={<FrontendNextjsArchitecture />} />
            <Route path="/learning/frontend-engineering/frontend-testing-quality" element={<FrontendTestingQuality />} />
            <Route path="/learning/frontend-engineering/module-12" element={<FrontendTestingQuality />} />
            <Route path="/courses/frontend-engineering/frontend-testing-quality" element={<FrontendTestingQuality />} />
            <Route path="/learning/frontend/frontend-testing-quality" element={<FrontendTestingQuality />} />
            <Route path="/learning/frontend/module-12" element={<FrontendTestingQuality />} />
            <Route path="/learning/frontend-engineering/frontend-performance-security-seo" element={<FrontendPerfSecuritySeo />} />
            <Route path="/learning/frontend-engineering/module-13" element={<FrontendPerfSecuritySeo />} />
            <Route path="/courses/frontend-engineering/frontend-performance-security-seo" element={<FrontendPerfSecuritySeo />} />
            <Route path="/learning/frontend/frontend-performance-security-seo" element={<FrontendPerfSecuritySeo />} />
            <Route path="/learning/frontend/module-13" element={<FrontendPerfSecuritySeo />} />
            <Route path="/learning/frontend-engineering/frontend-production-capstone" element={<FrontendProductionCapstone />} />
            <Route path="/learning/frontend-engineering/module-14" element={<FrontendProductionCapstone />} />
            <Route path="/courses/frontend-engineering/frontend-production-capstone" element={<FrontendProductionCapstone />} />
            <Route path="/learning/frontend/frontend-production-capstone" element={<FrontendProductionCapstone />} />
            <Route path="/learning/frontend/module-14" element={<FrontendProductionCapstone />} />

            {/* DATA ANALYTICS & BUSINESS INTELLIGENCE */}
            <Route path="/learning/data-analytics" element={<DataAnalyticsIntro />} />

            {/* DATA SCIENCE & STATISTICAL COMPUTING */}
            <Route path="/learning/data-science" element={<DataScienceIntro />} />
            <Route path="/learning/data-science/statistical-thinking-data-analysis" element={<DataScienceIntro />} />
            <Route path="/learning/data-science/module-1" element={<DataScienceIntro />} />
            <Route path="/learning/data-science/ds01" element={<DataScienceIntro />} />
            <Route path="/courses/data-science" element={<DataScienceIntro />} />
            <Route path="/learning/data-science/data-quality-statistical-preprocessing" element={<DataScienceDataQuality />} />
            <Route path="/learning/data-science/module-2" element={<DataScienceDataQuality />} />
            <Route path="/learning/data-science/ds02" element={<DataScienceDataQuality />} />
            <Route path="/courses/data-science/data-quality-statistical-preprocessing" element={<DataScienceDataQuality />} />
            <Route path="/learning/data-science/exploratory-data-analysis-descriptive-statistics" element={<DataScienceEda />} />
            <Route path="/learning/data-science/module-3" element={<DataScienceEda />} />
            <Route path="/learning/data-science/ds03" element={<DataScienceEda />} />
            <Route path="/courses/data-science/exploratory-data-analysis-descriptive-statistics" element={<DataScienceEda />} />
            <Route path="/learning/data-science/statistical-visualization-analytical-interpretation" element={<DataScienceVisualization />} />
            <Route path="/learning/data-science/module-4" element={<DataScienceVisualization />} />
            <Route path="/learning/data-science/ds04" element={<DataScienceVisualization />} />
            <Route path="/courses/data-science/statistical-visualization-analytical-interpretation" element={<DataScienceVisualization />} />
            <Route path="/learning/data-science/probability-theory-random-variables" element={<DataScienceProbability />} />
            <Route path="/learning/data-science/module-5" element={<DataScienceProbability />} />
            <Route path="/learning/data-science/ds05" element={<DataScienceProbability />} />
            <Route path="/courses/data-science/probability-theory-random-variables" element={<DataScienceProbability />} />
            <Route path="/learning/data-science/probability-distributions-statistical-simulation" element={<DataScienceDistributions />} />
            <Route path="/learning/data-science/module-6" element={<DataScienceDistributions />} />
            <Route path="/learning/data-science/ds06" element={<DataScienceDistributions />} />
            <Route path="/courses/data-science/probability-distributions-statistical-simulation" element={<DataScienceDistributions />} />
            <Route path="/learning/data-science/sampling-theory-estimation-confidence-intervals" element={<DataScienceSampling />} />
            <Route path="/learning/data-science/module-7" element={<DataScienceSampling />} />
            <Route path="/learning/data-science/ds07" element={<DataScienceSampling />} />
            <Route path="/courses/data-science/sampling-theory-estimation-confidence-intervals" element={<DataScienceSampling />} />
            <Route path="/learning/data-science/hypothesis-testing-statistical-decision-making" element={<DataScienceHypothesis />} />
            <Route path="/learning/data-science/module-8" element={<DataScienceHypothesis />} />
            <Route path="/learning/data-science/ds08" element={<DataScienceHypothesis />} />
            <Route path="/courses/data-science/hypothesis-testing-statistical-decision-making" element={<DataScienceHypothesis />} />
            <Route path="/learning/data-science/experimental-design-ab-testing" element={<DataScienceExperimentalDesign />} />
            <Route path="/learning/data-science/module-9" element={<DataScienceExperimentalDesign />} />
            <Route path="/learning/data-science/ds09" element={<DataScienceExperimentalDesign />} />
            <Route path="/courses/data-science/experimental-design-ab-testing" element={<DataScienceExperimentalDesign />} />
            <Route path="/learning/data-science/causal-inference-observational-studies" element={<DataScienceCausalInference />} />
            <Route path="/learning/data-science/module-10" element={<DataScienceCausalInference />} />
            <Route path="/learning/data-science/ds10" element={<DataScienceCausalInference />} />
            <Route path="/courses/data-science/causal-inference-observational-studies" element={<DataScienceCausalInference />} />
            <Route path="/learning/data-science/regression-analysis-generalized-linear-models" element={<DataScienceRegression />} />
            <Route path="/learning/data-science/module-11" element={<DataScienceRegression />} />
            <Route path="/learning/data-science/ds11" element={<DataScienceRegression />} />
            <Route path="/courses/data-science/regression-analysis-generalized-linear-models" element={<DataScienceRegression />} />
            <Route path="/learning/data-science/nonparametric-robust-statistical-methods" element={<DataScienceNonparametric />} />
            <Route path="/learning/data-science/module-12" element={<DataScienceNonparametric />} />
            <Route path="/learning/data-science/ds12" element={<DataScienceNonparametric />} />
            <Route path="/courses/data-science/nonparametric-robust-statistical-methods" element={<DataScienceNonparametric />} />
            <Route path="/learning/data-science/multivariate-categorical-data-analysis" element={<DataScienceMultivariate />} />
            <Route path="/learning/data-science/module-13" element={<DataScienceMultivariate />} />
            <Route path="/learning/data-science/ds13" element={<DataScienceMultivariate />} />
            <Route path="/courses/data-science/multivariate-categorical-data-analysis" element={<DataScienceMultivariate />} />
            <Route path="/learning/data-science/time-series-analysis-statistical-forecasting" element={<DataScienceTimeSeries />} />
            <Route path="/learning/data-science/module-14" element={<DataScienceTimeSeries />} />
            <Route path="/learning/data-science/ds14" element={<DataScienceTimeSeries />} />
            <Route path="/courses/data-science/time-series-analysis-statistical-forecasting" element={<DataScienceTimeSeries />} />
            <Route path="/learning/data-science/bayesian-statistics-computational-inference" element={<DataScienceBayesian />} />
            <Route path="/learning/data-science/module-15" element={<DataScienceBayesian />} />
            <Route path="/learning/data-science/ds15" element={<DataScienceBayesian />} />
            <Route path="/courses/data-science/bayesian-statistics-computational-inference" element={<DataScienceBayesian />} />
            <Route path="/learning/data-science/monte-carlo-simulation-reproducible-research" element={<DataScienceMonteCarlo />} />
            <Route path="/learning/data-science/module-16" element={<DataScienceMonteCarlo />} />
            <Route path="/learning/data-science/ds16" element={<DataScienceMonteCarlo />} />
            <Route path="/courses/data-science/monte-carlo-simulation-reproducible-research" element={<DataScienceMonteCarlo />} />
            <Route path="/learning/data-analytics/intro-data-analytics-bi" element={<DataAnalyticsIntro />} />
            <Route path="/learning/data-analytics/module-1" element={<DataAnalyticsIntro />} />
            <Route path="/learning/data-analytics/da-m1" element={<DataAnalyticsIntro />} />
            <Route path="/courses/data-analytics" element={<DataAnalyticsIntro />} />
            <Route path="/learning/data-analytics/business-problem-solving-kpi-frameworks" element={<DataAnalyticsMetricsKpis />} />
            <Route path="/learning/data-analytics/module-2" element={<DataAnalyticsMetricsKpis />} />
            <Route path="/learning/data-analytics/da-m2" element={<DataAnalyticsMetricsKpis />} />
            <Route path="/courses/data-analytics/business-problem-solving-kpi-frameworks" element={<DataAnalyticsMetricsKpis />} />
            <Route path="/learning/data-analytics/data-fundamentals-sources-collection" element={<DataAnalyticsDataSources />} />
            <Route path="/learning/data-analytics/module-3" element={<DataAnalyticsDataSources />} />
            <Route path="/learning/data-analytics/da-m3" element={<DataAnalyticsDataSources />} />
            <Route path="/courses/data-analytics/data-fundamentals-sources-collection" element={<DataAnalyticsDataSources />} />
            <Route path="/learning/data-analytics/data-quality-governance-privacy-ethics" element={<DataAnalyticsGovernanceEthics />} />
            <Route path="/learning/data-analytics/module-4" element={<DataAnalyticsGovernanceEthics />} />
            <Route path="/learning/data-analytics/da-m4" element={<DataAnalyticsGovernanceEthics />} />
            <Route path="/courses/data-analytics/data-quality-governance-privacy-ethics" element={<DataAnalyticsGovernanceEthics />} />
            <Route path="/learning/data-analytics/excel-for-data-analysis" element={<DataAnalyticsExcel />} />
            <Route path="/learning/data-analytics/module-5" element={<DataAnalyticsExcel />} />
            <Route path="/learning/data-analytics/da-m5" element={<DataAnalyticsExcel />} />
            <Route path="/courses/data-analytics/excel-for-data-analysis" element={<DataAnalyticsExcel />} />
            <Route path="/learning/data-analytics/advanced-excel-pivot-tables-dashboards" element={<DataAnalyticsAdvancedExcel />} />
            <Route path="/learning/data-analytics/module-6" element={<DataAnalyticsAdvancedExcel />} />
            <Route path="/learning/data-analytics/da-m6" element={<DataAnalyticsAdvancedExcel />} />
            <Route path="/courses/data-analytics/advanced-excel-pivot-tables-dashboards" element={<DataAnalyticsAdvancedExcel />} />
            <Route path="/learning/data-analytics/statistics-probability-for-data-analysts" element={<DataAnalyticsStatistics />} />
            <Route path="/learning/data-analytics/module-7" element={<DataAnalyticsStatistics />} />
            <Route path="/learning/data-analytics/da-m7" element={<DataAnalyticsStatistics />} />
            <Route path="/courses/data-analytics/statistics-probability-for-data-analysts" element={<DataAnalyticsStatistics />} />
            <Route path="/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation" element={<DataAnalyticsInference />} />
            <Route path="/learning/data-analytics/module-8" element={<DataAnalyticsInference />} />
            <Route path="/learning/data-analytics/da-m8" element={<DataAnalyticsInference />} />
            <Route path="/courses/data-analytics/statistical-inference-hypothesis-testing-experimentation" element={<DataAnalyticsInference />} />
            <Route path="/learning/data-analytics/sql-fundamentals-for-data-analysts" element={<DataAnalyticsSqlFundamentals />} />
            <Route path="/learning/data-analytics/module-9" element={<DataAnalyticsSqlFundamentals />} />
            <Route path="/learning/data-analytics/da-m9" element={<DataAnalyticsSqlFundamentals />} />
            <Route path="/courses/data-analytics/sql-fundamentals-for-data-analysts" element={<DataAnalyticsSqlFundamentals />} />
            <Route path="/learning/data-analytics/sql-joins-subqueries-business-data-analysis" element={<DataAnalyticsSqlJoins />} />
            <Route path="/learning/data-analytics/module-10" element={<DataAnalyticsSqlJoins />} />
            <Route path="/learning/data-analytics/da-m10" element={<DataAnalyticsSqlJoins />} />
            <Route path="/courses/data-analytics/sql-joins-subqueries-business-data-analysis" element={<DataAnalyticsSqlJoins />} />
            <Route path="/learning/data-analytics/advanced-sql-analytical-querying" element={<DataAnalyticsAdvancedSql />} />
            <Route path="/learning/data-analytics/module-11" element={<DataAnalyticsAdvancedSql />} />
            <Route path="/learning/data-analytics/da-m11" element={<DataAnalyticsAdvancedSql />} />
            <Route path="/courses/data-analytics/advanced-sql-analytical-querying" element={<DataAnalyticsAdvancedSql />} />
            <Route path="/learning/data-analytics/python-programming-essentials-for-analysts" element={<DataAnalyticsPythonEssentials />} />
            <Route path="/learning/data-analytics/module-12" element={<DataAnalyticsPythonEssentials />} />
            <Route path="/learning/data-analytics/da-m12" element={<DataAnalyticsPythonEssentials />} />
            <Route path="/courses/data-analytics/python-programming-essentials-for-analysts" element={<DataAnalyticsPythonEssentials />} />
            <Route path="/learning/data-analytics/numpy-pandas-data-manipulation" element={<DataAnalyticsNumpyPandas />} />
            <Route path="/learning/data-analytics/module-13" element={<DataAnalyticsNumpyPandas />} />
            <Route path="/learning/data-analytics/da-m13" element={<DataAnalyticsNumpyPandas />} />
            <Route path="/courses/data-analytics/numpy-pandas-data-manipulation" element={<DataAnalyticsNumpyPandas />} />
            <Route path="/learning/data-analytics/exploratory-data-analysis-data-visualization-python" element={<DataAnalyticsEdaVisualization />} />
            <Route path="/learning/data-analytics/module-14" element={<DataAnalyticsEdaVisualization />} />
            <Route path="/learning/data-analytics/da-m14" element={<DataAnalyticsEdaVisualization />} />
            <Route path="/courses/data-analytics/exploratory-data-analysis-data-visualization-python" element={<DataAnalyticsEdaVisualization />} />
            <Route path="/learning/data-analytics/business-analytics-techniques-forecasting" element={<DataAnalyticsForecasting />} />
            <Route path="/learning/data-analytics/module-15" element={<DataAnalyticsForecasting />} />
            <Route path="/learning/data-analytics/da-m15" element={<DataAnalyticsForecasting />} />
            <Route path="/courses/data-analytics/business-analytics-techniques-forecasting" element={<DataAnalyticsForecasting />} />
            <Route path="/learning/data-analytics/business-intelligence-architecture-analytics-systems" element={<DataAnalyticsBiArchitecture />} />
            <Route path="/learning/data-analytics/module-16" element={<DataAnalyticsBiArchitecture />} />
            <Route path="/learning/data-analytics/da-m16" element={<DataAnalyticsBiArchitecture />} />
            <Route path="/courses/data-analytics/business-intelligence-architecture-analytics-systems" element={<DataAnalyticsBiArchitecture />} />
            <Route path="/learning/data-analytics/dimensional-modeling-analytical-data-design" element={<DataAnalyticsDimensionalModeling />} />
            <Route path="/learning/data-analytics/module-17" element={<DataAnalyticsDimensionalModeling />} />
            <Route path="/learning/data-analytics/da-m17" element={<DataAnalyticsDimensionalModeling />} />
            <Route path="/courses/data-analytics/dimensional-modeling-analytical-data-design" element={<DataAnalyticsDimensionalModeling />} />
            <Route path="/learning/data-analytics/data-preparation-transformation-power-query" element={<DataAnalyticsPowerQuery />} />
            <Route path="/learning/data-analytics/module-18" element={<DataAnalyticsPowerQuery />} />
            <Route path="/learning/data-analytics/da-m18" element={<DataAnalyticsPowerQuery />} />
            <Route path="/courses/data-analytics/data-preparation-transformation-power-query" element={<DataAnalyticsPowerQuery />} />
            <Route path="/learning/data-analytics/power-bi-fundamentals-data-connectivity" element={<DataAnalyticsPowerBiFundamentals />} />
            <Route path="/learning/data-analytics/module-19" element={<DataAnalyticsPowerBiFundamentals />} />
            <Route path="/learning/data-analytics/da-m19" element={<DataAnalyticsPowerBiFundamentals />} />
            <Route path="/courses/data-analytics/power-bi-fundamentals-data-connectivity" element={<DataAnalyticsPowerBiFundamentals />} />
            <Route path="/learning/data-analytics/power-bi-data-modeling-relationships" element={<DataAnalyticsPowerBiModeling />} />
            <Route path="/learning/data-analytics/module-20" element={<DataAnalyticsPowerBiModeling />} />
            <Route path="/learning/data-analytics/da-m20" element={<DataAnalyticsPowerBiModeling />} />
            <Route path="/courses/data-analytics/power-bi-data-modeling-relationships" element={<DataAnalyticsPowerBiModeling />} />
            <Route path="/learning/data-analytics/dax-fundamentals-business-calculations" element={<DataAnalyticsDaxFundamentals />} />
            <Route path="/learning/data-analytics/module-21" element={<DataAnalyticsDaxFundamentals />} />
            <Route path="/learning/data-analytics/da-m21" element={<DataAnalyticsDaxFundamentals />} />
            <Route path="/courses/data-analytics/dax-fundamentals-business-calculations" element={<DataAnalyticsDaxFundamentals />} />
            <Route path="/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations" element={<DataAnalyticsAdvancedDax />} />
            <Route path="/learning/data-analytics/module-22" element={<DataAnalyticsAdvancedDax />} />
            <Route path="/learning/data-analytics/da-m22" element={<DataAnalyticsAdvancedDax />} />
            <Route path="/courses/data-analytics/advanced-dax-time-intelligence-analytical-calculations" element={<DataAnalyticsAdvancedDax />} />
            <Route path="/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design" element={<DataAnalyticsPowerBiVisualization />} />
            <Route path="/learning/data-analytics/module-23" element={<DataAnalyticsPowerBiVisualization />} />
            <Route path="/learning/data-analytics/da-m23" element={<DataAnalyticsPowerBiVisualization />} />
            <Route path="/courses/data-analytics/power-bi-data-visualization-reports-dashboard-design" element={<DataAnalyticsPowerBiVisualization />} />
            <Route path="/learning/data-analytics/power-bi-service-deployment-security-administration" element={<DataAnalyticsPowerBiService />} />
            <Route path="/learning/data-analytics/module-24" element={<DataAnalyticsPowerBiService />} />
            <Route path="/learning/data-analytics/da-m24" element={<DataAnalyticsPowerBiService />} />
            <Route path="/courses/data-analytics/power-bi-service-deployment-security-administration" element={<DataAnalyticsPowerBiService />} />
            <Route path="/learning/data-analytics/tableau-modern-bi-ecosystem" element={<DataAnalyticsTableauBi />} />
            <Route path="/learning/data-analytics/module-25" element={<DataAnalyticsTableauBi />} />
            <Route path="/learning/data-analytics/da-m25" element={<DataAnalyticsTableauBi />} />
            <Route path="/courses/data-analytics/tableau-modern-bi-ecosystem" element={<DataAnalyticsTableauBi />} />
            <Route path="/learning/data-analytics/industry-specific-business-functional-analytics" element={<DataAnalyticsIndustryAnalytics />} />
            <Route path="/learning/data-analytics/module-26" element={<DataAnalyticsIndustryAnalytics />} />
            <Route path="/learning/data-analytics/da-m26" element={<DataAnalyticsIndustryAnalytics />} />
            <Route path="/courses/data-analytics/industry-specific-business-functional-analytics" element={<DataAnalyticsIndustryAnalytics />} />
            <Route path="/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics" element={<DataAnalyticsDecisionIntelligence />} />
            <Route path="/learning/data-analytics/module-27" element={<DataAnalyticsDecisionIntelligence />} />
            <Route path="/learning/data-analytics/da-m27" element={<DataAnalyticsDecisionIntelligence />} />
            <Route path="/courses/data-analytics/data-storytelling-decision-intelligence-ai-analytics" element={<DataAnalyticsDecisionIntelligence />} />
            <Route path="/learning/data-analytics/capstone-projects-portfolio-professional-readiness" element={<DataAnalyticsCapstonePortfolio />} />
            <Route path="/learning/data-analytics/module-28" element={<DataAnalyticsCapstonePortfolio />} />
            <Route path="/learning/data-analytics/da-m28" element={<DataAnalyticsCapstonePortfolio />} />
            <Route path="/courses/data-analytics/capstone-projects-portfolio-professional-readiness" element={<DataAnalyticsCapstonePortfolio />} />

            {/* COURSE ALIASES FOR SEAMLESS DIRECT URL NAVIGATION */}
            <Route path="/courses/operating-systems" element={<OSIntro />} />
            <Route path="/courses/os" element={<OSIntro />} />
            <Route path="/courses/computer-networks" element={<NetworkIntro />} />
            <Route path="/courses/networks" element={<NetworkIntro />} />
            <Route path="/courses/cybersecurity" element={<CybersecurityIntro />} />
            <Route path="/courses/system-design" element={<SystemDesignIntro />} />
            <Route path="/courses/cloud" element={<CloudComputing />} />
            <Route path="/courses/devops" element={<DevOpsLinux />} />
            {/* INTERVIEW PAGE */}
            <Route
              path="/interview"
              element={
                <ProtectedRoute>
                  <InterviewRoom />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview/results"
              element={
                <ProtectedRoute>
                  <InterviewRoom />
                </ProtectedRoute>
              }
            />

            {/* SEO / AEO / GEO PUBLIC PAGES */}
            <Route path="/ai-interview" element={<AIInterviewLanding />} />
            <Route path="/about" element={<About />} />
            <Route path="/guides" element={<GuidesHub />} />
            <Route path="/guides/:slug" element={<GuideArticle />} />
            <Route path="/concepts" element={<ConceptsHub />} />
            <Route path="/concepts/:category" element={<ConceptCategoryHub />} />
            <Route path="/concepts/:category/:slug" element={<ConceptDetail />} />

            {/* NOT FOUND ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </React.Suspense>
          {SHOW_NOVA_AI && (
            <React.Suspense fallback={null}>
              <VoiceAssistant />
            </React.Suspense>
          )}
        </NovaProvider>
      </VoiceProvider>
    </NavigationProvider>
  </AuthProvider>
</BrowserRouter>
</AppErrorBoundary>
  );
}

export default App;
