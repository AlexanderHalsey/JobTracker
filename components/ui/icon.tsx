import {
  Alert02Icon,
  ArrowDown01Icon,
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRight01Icon,
  ArrowRightIcon,
  ArrowUp01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  ChevronDown,
  ClockAlertIcon,
  FilterIcon,
  InformationCircleIcon,
  Loading03Icon,
  MoreHorizontalIcon,
  MultiplicationSignCircleIcon,
  PencilEdit02Icon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { HugeiconsIconProps } from "@hugeicons/react"

const iconMap = {
  alert02: Alert02Icon,
  arrowDown01: ArrowDown01Icon,
  arrowDown: ArrowDownIcon,
  arrowLeft: ArrowLeftIcon,
  arrowRight01: ArrowRight01Icon,
  arrowRight: ArrowRightIcon,
  arrowUp01: ArrowUp01Icon,
  cancel01: Cancel01Icon,
  checkmarkCircle02: CheckmarkCircle02Icon,
  chevronDown: ChevronDown,
  clockAlert: ClockAlertIcon,
  filter: FilterIcon,
  informationCircle: InformationCircleIcon,
  loading03: Loading03Icon,
  moreHorizontal: MoreHorizontalIcon,
  multiplicationSignCircle: MultiplicationSignCircleIcon,
  pencilEdit02: PencilEdit02Icon,
  tick02: Tick02Icon,
  unfoldMore: UnfoldMoreIcon,
} as const

export type IconName = keyof typeof iconMap

type IconProps = Omit<HugeiconsIconProps, "icon"> & { name: IconName }

export function Icon({ name, ...props }: IconProps) {
  return <HugeiconsIcon icon={iconMap[name]} {...props} />
}
